
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as authRepository from "./auth.repository";
import { AppError } from "../../errors/AppError";

// Register a new user.
export const registerUser = async (
    name: string,
    email: string,
    password: string
) => {
    const existingUser = await authRepository.findUserByEmail(email);

    if (existingUser) {
        throw new AppError("EMAIL_ALREADY_EXISTS", "Email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    return authRepository.createUser(name, email, passwordHash);
};

// Log in an existing user.
export const loginUser = async (
    email: string,
    password: string
) => {
    // Find the user using their email address.
    const user = await authRepository.findUserByEmail(email);

    // Reject login if the email does not exist.
    if (!user) {
        throw new AppError("INVALID_CREDENTIALS", "Invalid email or password");
    }

    // Compare the entered password with the stored password hash.
    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    // Reject login if the password is incorrect.
    if (!isPasswordValid) {
        throw new AppError("INVALID_CREDENTIALS", "Invalid email or password");
    }

    // Read the JWT secret from environment variables.
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new AppError("JWT_SECRET_NOT_CONFIGURED", "Internal server error");
    }

    // Generate a token containing the user's ID and role.
    const token = jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        jwtSecret,
        {
            expiresIn: "1d"
        }
    );

    // Return the token and only public user information.
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};
