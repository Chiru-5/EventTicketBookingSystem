
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import { prisma } from "../config/database";
import jwt from "jsonwebtoken";

// Group all user registration tests together.
describe("POST /api/auth/register", () => {

    // Clean the testing database before each test.
    // We delete bookings first because they reference users.
    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.user.deleteMany();
    });

    // Close the Prisma connection after all tests finish.
    afterAll(async () => {
        await prisma.$disconnect();
    });

    // Test successful user registration.
    it("should register a new user successfully", async () => {

        // Arrange: Prepare valid registration details.
        const userData = {
            name: "  Chandan  ",
            email: "chandan@example.com",
            password: "SecurePass123"
        };

        // Act: Send a registration request to the API.
        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        // Assert: Verify that registration was successful.
        expect(response.status).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "User registered successfully"
        );

        expect(response.body.data).toEqual(
            expect.objectContaining({
                name: "Chandan",
                email: "chandan@example.com",
                role: "USER"
            })
        );

        // The password hash must never be exposed in the response.
        expect(response.body.data.passwordHash).toBeUndefined();

        // Verify that the user was actually saved in PostgreSQL.
        const savedUser = await prisma.user.findUnique({
            where: {
                email: "chandan@example.com"
            }
        });

        expect(savedUser).not.toBeNull();

        // Verify that whitespace was removed before saving.
        expect(savedUser!.name).toBe("Chandan");

        // Verify that the original password is not stored directly.
        expect(savedUser!.passwordHash).not.toBe("SecurePass123");

        // Verify that the stored hash matches the original password.
        const isPasswordValid = await bcrypt.compare(
            "SecurePass123",
            savedUser!.passwordHash
        );

        expect(isPasswordValid).toBe(true);
    });


    it("should reject registration when email already exists", async () => {
        const userData = {
            name: "Chandan",
            email: "chandan@example.com",
            password: "SecurePass123"
        };

        // Register the user for the first time.
        await request(app)
            .post("/api/auth/register")
            .send(userData);

        // Try registering again with the same email.
        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Email already exists");
    });


    it("should reject registration with an invalid email", async () => {
        const userData = {
            name: "Chandan",
            email: "invalid-email",
            password: "SecurePass123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration with an empty name", async () => {
        const userData = {
            name: "",
            email: "chandan@example.com",
            password: "SecurePass123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration when name has fewer than 2 characters", async () => {
        const userData = {
            name: "A",
            email: "chandan@example.com",
            password: "SecurePass123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration when password has fewer than 8 characters", async () => {
        const userData = {
            name: "Chandan",
            email: "chandan@example.com",
            password: "abc123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration when name is missing", async () => {
        const userData = {
            email: "chandan@example.com",
            password: "SecurePass123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration when email is missing", async () => {
        const userData = {
            name: "Chandan",
            password: "SecurePass123"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });


    it("should reject registration when password is missing", async () => {
        const userData = {
            name: "Chandan",
            email: "chandan@example.com"
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Validation failed");
    });

});



describe("User Login", () => {
    it("should login a user with valid credentials", async () => {
        // First, create a user who already has a hashed password.
        const passwordHash = await bcrypt.hash("SecurePass123", 12);

        await prisma.user.create({
            data: {
                name: "Chandan",
                email: "login@example.com",
                passwordHash
            }
        });

        // Attempt to log in using the correct email and password.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "login@example.com",
                password: "SecurePass123"
            });

        // Verify that login was successful.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Login successful");

        // Verify that a JWT token was returned.
        expect(response.body.data.token).toBeDefined();
        expect(typeof response.body.data.token).toBe("string");

        // Verify that user details were returned.
        expect(response.body.data.user).toMatchObject({
            name: "Chandan",
            email: "login@example.com",
            role: "USER"
        });

        // The password hash must never be returned.
        expect(response.body.data.user.passwordHash).toBeUndefined();
    });



    it("should reject login when the email does not exist", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "SecurePass123"
            });

        // Verify that login is rejected.
        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid email or password"
        });
    });



    it("should reject login when the password is incorrect", async () => {
        // Create a user with a known password hash.
        const passwordHash = await bcrypt.hash("SecurePass123", 12);

        await prisma.user.create({
            data: {
                name: "Chandan",
                email: "wrongpassword@example.com",
                passwordHash
            }
        });

        // Attempt login using an incorrect password.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "wrongpassword@example.com",
                password: "WrongPass123"
            });

        // Verify that login is rejected.
        expect(response.status).toBe(401);

        // Verify that the error message does not reveal which credential was wrong.
        expect(response.body).toEqual({
            success: false,
            message: "Invalid email or password"
        });
    });


    it("should reject login when the password is empty", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "chandan@example.com",
                password: ""
            });

        // An empty password should fail request validation.
        expect(response.status).toBe(400);
    });



    it("should reject login when the email format is invalid", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "chandan-example.com",
                password: "SecurePass123"
            });

        // Invalid email format should fail validation.
        expect(response.status).toBe(400);
    });


    it("should generate a valid JWT containing the user's ID and role", async () => {
        // Create a user with a hashed password.
        const passwordHash = await bcrypt.hash("SecurePass123", 12);

        const createdUser = await prisma.user.create({
            data: {
                name: "Chandan",
                email: "jwt@example.com",
                passwordHash
            }
        });

        // Log in using valid credentials.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "jwt@example.com",
                password: "SecurePass123"
            });

        // Verify successful login.
        expect(response.status).toBe(200);

        // Verify the JWT signature using our application secret.
        const decodedToken = jwt.verify(
            response.body.data.token,
            process.env.JWT_SECRET!
        );

        // Verify that the token contains the correct user information.
        expect(decodedToken).toMatchObject({
            userId: createdUser.id,
            role: "USER"
        });
    });



});
