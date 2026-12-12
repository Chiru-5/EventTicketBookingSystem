import request from "supertest";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import app from "../app";
import { prisma } from "../config/database";

// Remove existing bookings and events before each test.
beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
});

// Disconnect the database after all tests finish.
afterAll(async () => {
    await prisma.$disconnect();
});

// Generate a valid USER token.
const generateUserToken = () => {
    return jwt.sign(
        {
            userId: "test-user-id",
            role: Role.USER
        },
        process.env.JWT_SECRET!,
        {
            expiresIn: "1h"
        }
    );
};


describe("Booking Creation", () => {

    it("should allow a user to book tickets successfully", async () => {

        // Create a real user in the test database.
        // A booking must be associated with an existing user.
        const user = await prisma.user.create({
            data: {
                name: "Booking Test User",
                email: `booking${Date.now()}@test.com`,
                passwordHash: "hashed-password"
            }
        });

        // Generate an authentication token for this user.
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );

        // Create an event with 10 available seats.
        const event = await prisma.event.create({
            data: {
                eventCode: `BOOK${Date.now()}`,
                name: "Test Concert",
                venue: "Test Stadium",
                category: "Music",
                dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 10
            }
        });

        // Request 2 tickets for this event.
        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                eventId: event.id,
                tickets: 2
            });

        // Verify that the API responds with HTTP 201.
        expect(response.status).toBe(201);

        expect(response.body.success).toBe(true);

        // Verify the number of tickets booked.
        expect(response.body.data.tickets).toBe(2);

        // Verify the total price: 500 * 2 = 1000.
        expect(Number(response.body.data.totalPrice)).toBe(1000);

        // Verify that the booking exists in the database.
        const savedBooking = await prisma.booking.findUnique({
            where: {
                id: response.body.data.id
            }
        });

        expect(savedBooking).not.toBeNull();
        expect(savedBooking?.userId).toBe(user.id);
        expect(savedBooking?.eventId).toBe(event.id);

        // Verify that available seats decreased from 10 to 8.
        const updatedEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(updatedEvent?.availableSeats).toBe(8);
    });



    it("should reject booking when requested tickets exceed available seats", async () => {

        // Create a real user.
        const user = await prisma.user.create({
            data: {
                name: "Insufficient Seats User",
                email: `insufficient${Date.now()}@test.com`,
                passwordHash: "hashed-password"
            }
        });

        // Generate an authentication token.
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );

        // Create an event with only 1 available seat.
        const event = await prisma.event.create({
            data: {
                eventCode: `SEAT${Date.now()}`,
                name: "Limited Seats Concert",
                venue: "Test Stadium",
                category: "Music",
                dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
                ticketPrice: 500,
                totalSeats: 1,
                availableSeats: 1
            }
        });

        // Try to book 2 tickets when only 1 is available.
        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                eventId: event.id,
                tickets: 2
            });

        // The API should reject the booking.
        expect(response.status).toBe(400);

        expect(response.body.success).toBe(false);

        // Verify that the available seat count remains unchanged.
        const updatedEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(updatedEvent?.availableSeats).toBe(1);

        // Verify that no booking was created.
        const bookings = await prisma.booking.findMany({
            where: {
                userId: user.id,
                eventId: event.id
            }
        });

        expect(bookings).toHaveLength(0);
    });


    it.each([0, -1, 1.5])(
        "should reject an invalid ticket quantity: %s",
        async (tickets) => {

            // Use an authenticated normal-user token.
            const token = generateUserToken();

            // Send a booking request with an invalid ticket quantity.
            const response = await request(app)
                .post("/api/bookings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    eventId: "550e8400-e29b-41d4-a716-446655440000",
                    tickets
                });

            // The validation middleware should reject the request.
            expect(response.status).toBe(400);

            expect(response.body.success).toBe(false);
        }
    );


    it("should return 404 when booking a nonexistent event", async () => {

        // Generate a token for an authenticated user.
        const token = generateUserToken();

        // Use a valid UUID that does not belong to an existing event.
        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                eventId: "550e8400-e29b-41d4-a716-446655440000",
                tickets: 2
            });

        // The API should report that the event does not exist.
        expect(response.status).toBe(404);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe("Event not found");
    });



    it("should reject booking tickets for a past event", async () => {

        // Create a real user.
        const user = await prisma.user.create({
            data: {
                name: "Past Event User",
                email: `past${Date.now()}@test.com`,
                passwordHash: "hashed-password"
            }
        });

        // Generate an authentication token.
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );

        // Create an event whose date has already passed.
        const event = await prisma.event.create({
            data: {
                eventCode: `PAST${Date.now()}`,
                name: "Past Concert",
                venue: "Test Stadium",
                category: "Music",
                dateTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 10
            }
        });

        // Try to book 2 tickets for the past event.
        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                eventId: event.id,
                tickets: 2
            });

        // Booking a past event should be rejected.
        expect(response.status).toBe(400);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe("Cannot book tickets for a past event");

        // Verify that available seats remain unchanged.
        const updatedEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(updatedEvent?.availableSeats).toBe(10);

        // Verify that no booking was created.
        const bookings = await prisma.booking.findMany({
            where: {
                userId: user.id,
                eventId: event.id
            }
        });

        expect(bookings).toHaveLength(0);
    });


    it("should reject booking when user is not authenticated", async () => {
        const response = await request(app)
            .post("/api/bookings")
            .send({
                eventId: "00000000-0000-4000-8000-000000000001",
                tickets: 2
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Authentication required");
    });


    it("should prevent overbooking when multiple requests happen simultaneously", async () => {
        // Create a real user for the booking requests.
        const user = await prisma.user.create({
            data: {
                name: "Concurrent Booking User",
                email: `concurrent${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Generate an authentication token for this user.
        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        // Create an event with only 5 available seats.
        const event = await prisma.event.create({
            data: {
                eventCode: `CONCURRENT-${Date.now()}`,
                name: "Concurrent Booking Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 5,
                availableSeats: 5
            }
        });

        // Send two booking requests at the same time.
        const [response1, response2] = await Promise.all([
            request(app)
                .post("/api/bookings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    eventId: event.id,
                    tickets: 4
                }),

            request(app)
                .post("/api/bookings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    eventId: event.id,
                    tickets: 4
                })
        ]);

        // Exactly one request should succeed.
        const statuses = [response1.status, response2.status].sort();

        expect(statuses).toEqual([201, 400]);

        // Check the actual database state.
        const updatedEvent = await prisma.event.findUnique({
            where: { id: event.id }
        });

        const bookings = await prisma.booking.findMany({
            where: { eventId: event.id }
        });

        expect(updatedEvent?.availableSeats).toBe(1);
        expect(bookings).toHaveLength(1);
        expect(bookings[0].tickets).toBe(4);
    });
});


describe("Get My Bookings", () => {

    it("should return all bookings belonging to the authenticated user", async () => {

        // Create a real user.
        const user = await prisma.user.create({
            data: {
                name: "Booking History User",
                email: `history${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Generate a JWT token for this user.
        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        // Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: `HISTORY-${Date.now()}`,
                name: "History Test Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        // Create a booking for this user.
        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        // Request the user's booking history.
        const response = await request(app)
            .get("/api/bookings")
            .set("Authorization", `Bearer ${token}`);

        // Verify the API response.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(1);

        // Verify the returned booking.
        expect(response.body.data[0].id).toBe(booking.id);
        expect(response.body.data[0].tickets).toBe(2);
        expect(response.body.data[0].event.id).toBe(event.id);
        expect(response.body.data[0].event.name).toBe("History Test Event");
    });


    it("should not return bookings belonging to another user", async () => {

        // Create the authenticated user.
        const currentUser = await prisma.user.create({
            data: {
                name: "Current User",
                email: `current${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Create another user.
        const anotherUser = await prisma.user.create({
            data: {
                name: "Another User",
                email: `another${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Generate a token for the current user.
        const token = jwt.sign(
            {
                userId: currentUser.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        // Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: `ISOLATION-${Date.now()}`,
                name: "User Isolation Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        // Create a booking belonging to the other user.
        await prisma.booking.create({
            data: {
                userId: anotherUser.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        // Request bookings as the current user.
        const response = await request(app)
            .get("/api/bookings")
            .set("Authorization", `Bearer ${token}`);

        // The other user's booking must not be returned.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(0);
    });


    it("should return a specific booking belonging to the authenticated user", async () => {
        const user = await prisma.user.create({
            data: {
                name: "Booking Detail User",
                email: `detail${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        const event = await prisma.event.create({
            data: {
                eventCode: `DETAIL-${Date.now()}`,
                name: "Booking Detail Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        const response = await request(app)
            .get(`/api/bookings/${booking.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(booking.id);
        expect(response.body.data.tickets).toBe(2);
        expect(response.body.data.event.id).toBe(event.id);
    });

    it("should not allow a user to access another user's booking", async () => {
        // Create the authenticated user.
        const currentUser = await prisma.user.create({
            data: {
                name: "Current Booking User",
                email: `currentbooking${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Create another user who owns the booking.
        const bookingOwner = await prisma.user.create({
            data: {
                name: "Booking Owner",
                email: `owner${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Generate a token for the current user.
        const token = jwt.sign(
            {
                userId: currentUser.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        // Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: `OWNER-${Date.now()}`,
                name: "Booking Ownership Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 86400000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        // Create a booking belonging to the other user.
        const booking = await prisma.booking.create({
            data: {
                userId: bookingOwner.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        // Try to access that booking using the current user's token.
        const response = await request(app)
            .get(`/api/bookings/${booking.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Booking not found");
    });

    it("should return 404 when the booking does not exist", async () => {
        const user = await prisma.user.create({
            data: {
                name: "Missing Booking User",
                email: `missing${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        const response = await request(app)
            .get("/api/bookings/00000000-0000-4000-8000-000000000001")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Booking not found");
    });

});


describe("Booking Cancellation", () => {
    // Create reusable data for cancellation tests.
    const createCancellationTestData = async (
        eventOffsetMs = 2 * 24 * 60 * 60 * 1000
    ) => {
        const user = await prisma.user.create({
            data: {
                name: "Cancellation Test User",
                email: `cancel${Date.now()}${Math.random()}@test.com`,
                passwordHash: "test-password"
            }
        });

        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        const event = await prisma.event.create({
            data: {
                eventCode: `CANCEL-${Date.now()}-${Math.random()}`,
                name: "Cancellation Test Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + eventOffsetMs),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        return { user, token, event, booking };
    };

    it("should allow a user to cancel their booking successfully", async () => {

        // Create a user.
        const user = await prisma.user.create({
            data: {
                name: "Cancellation User",
                email: `cancel${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        // Generate a JWT token for the user.
        const token = jwt.sign(
            {
                userId: user.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        // Create an event that starts two days from now.
        const event = await prisma.event.create({
            data: {
                eventCode: `CANCEL-${Date.now()}`,
                name: "Cancellation Test Event",
                venue: "Test Venue",
                category: "Technology",
                dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                ticketPrice: 500,
                totalSeats: 10,
                availableSeats: 8
            }
        });

        // Create a confirmed booking for two tickets.
        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 2,
                totalPrice: 1000
            }
        });

        // Request cancellation.
        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`)
            .set("Authorization", `Bearer ${token}`);

        // Verify the API response.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe("CANCELLED");

        // Verify the booking status in the database.
        const updatedBooking = await prisma.booking.findUnique({
            where: { id: booking.id }
        });

        expect(updatedBooking?.status).toBe("CANCELLED");

        // Verify that the two seats have been restored.
        const updatedEvent = await prisma.event.findUnique({
            where: { id: event.id }
        });

        expect(updatedEvent?.availableSeats).toBe(10);
    });


    it("should not allow a user to cancel another user's booking", async () => {
        const { booking } = await createCancellationTestData();

        const anotherUser = await prisma.user.create({
            data: {
                name: "Another User",
                email: `another${Date.now()}@test.com`,
                passwordHash: "test-password"
            }
        });

        const anotherToken = jwt.sign(
            {
                userId: anotherUser.id,
                role: Role.USER
            },
            process.env.JWT_SECRET as string
        );

        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`)
            .set("Authorization", `Bearer ${anotherToken}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Booking not found");

        const unchangedBooking = await prisma.booking.findUnique({
            where: { id: booking.id }
        });

        expect(unchangedBooking?.status).toBe("CONFIRMED");
    });

    it("should reject cancellation within the 12-hour deadline", async () => {
        const { booking, token, event } =
            await createCancellationTestData(6 * 60 * 60 * 1000);

        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Cancellation is only allowed more than 12 hours before the event"
        );

        const unchangedBooking = await prisma.booking.findUnique({
            where: { id: booking.id }
        });

        const unchangedEvent = await prisma.event.findUnique({
            where: { id: event.id }
        });

        expect(unchangedBooking?.status).toBe("CONFIRMED");
        expect(unchangedEvent?.availableSeats).toBe(8);
    });

    it("should reject cancellation when exactly 12 hours remain", async () => {
        const { booking, token } =
            await createCancellationTestData(12 * 60 * 60 * 1000);

        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Cancellation is only allowed more than 12 hours before the event"
        );
    });

    it("should not allow a booking to be cancelled twice", async () => {
        const { booking, token, event } =
            await createCancellationTestData();

        // Cancel the booking once.
        await prisma.booking.update({
            where: { id: booking.id },
            data: { status: "CANCELLED" }
        });

        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Booking is already cancelled");

        const unchangedEvent = await prisma.event.findUnique({
            where: { id: event.id }
        });

        // Seats must not be restored a second time.
        expect(unchangedEvent?.availableSeats).toBe(8);
    });

    it("should return 404 when the booking does not exist", async () => {
        const { token } = await createCancellationTestData();

        const response = await request(app)
            .patch("/api/bookings/00000000-0000-4000-8000-000000000000/cancel")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Booking not found");
    });

    it("should reject cancellation when the user is not authenticated", async () => {
        const { booking } = await createCancellationTestData();

        const response = await request(app)
            .patch(`/api/bookings/${booking.id}/cancel`);

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Authentication required");
    });

});