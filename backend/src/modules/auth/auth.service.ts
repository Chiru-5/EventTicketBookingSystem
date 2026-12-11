
import bcrypt from "bcryptjs";
import * as authRepository from "./auth.repository";

// Contains the business logic for registering a user.
export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  // Check whether another account already uses this email.
  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // Never store a plain-text password in the database.
  // Hash the password before saving it.
  const passwordHash = await bcrypt.hash(password, 12);

  // Save the new user and return their public details.
  return authRepository.createUser(
    name,
    email,
    passwordHash
  );
};
