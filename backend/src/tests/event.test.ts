
import request from "supertest";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import app from "../app";
import { prisma } from "../config/database";

// Remove existing events before each test to keep tests independent.
beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
});

// Disconnect the database after all tests finish.
afterAll(async () => {
    await prisma.$disconnect();
});

// Generate a valid ADMIN token for protected API requests.
const generateAdminToken = () => {
    return jwt.sign(
        {
            userId: "test-admin-id",
            role: Role.ADMIN
        },
        process.env.JWT_SECRET!,
        {
            expiresIn: "1h"
        }
    );
};



// Generate a valid USER token for protected API requests.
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




describe("Event Creation", () => {
    it("should allow an ADMIN to create an event successfully", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT001",
            name: "Tech Conference 2027",
            venue: "Convention Centre",
            category: "Technology",
            dateTime: "2027-05-20T10:00:00.000Z",
            ticketPrice: 499.99,
            totalSeats: 500
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.data).toMatchObject({
            eventCode: "EVT001",
            name: "Tech Conference 2027",
            venue: "Convention Centre",
            category: "Technology",
            totalSeats: 500,
            availableSeats: 500
        });

        expect(Number(response.body.data.ticketPrice)).toBe(499.99);

        // Confirm that the event was actually saved in PostgreSQL.
        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT001"
            }
        });

        expect(savedEvent).not.toBeNull();
    });



    it("should reject event creation by a USER", async () => {
        const token = generateUserToken();

        const eventData = {
            eventCode: "EVT002",
            name: "Music Festival 2027",
            venue: "City Stadium",
            category: "Music",
            dateTime: "2027-06-20T10:00:00.000Z",
            ticketPrice: 299.99,
            totalSeats: 300
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(403);

        expect(response.body).toEqual({
            success: false,
            message: "Access forbidden"
        });

        // Verify that the event was not created.
        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT002"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation without an authentication token", async () => {
        const eventData = {
            eventCode: "EVT003",
            name: "Developer Conference 2027",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-07-20T10:00:00.000Z",
            ticketPrice: 399.99,
            totalSeats: 400
        };

        const response = await request(app)
            .post("/api/events")
            .send(eventData);

        expect(response.status).toBe(401);

        expect(response.body).toEqual({
            success: false,
            message: "Authentication required"
        });

        // Confirm that the event was not saved.
        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT003"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation with a past date", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT004",
            name: "Past Technology Conference",
            venue: "Old Convention Centre",
            category: "Technology",
            dateTime: "2020-01-01T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 200
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        // Confirm that the invalid event was not saved.
        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT004"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation with a zero ticket price", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT005",
            name: "Free Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-08-20T10:00:00.000Z",
            ticketPrice: 0,
            totalSeats: 200
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT005"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation with a negative ticket price", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT006",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-09-20T10:00:00.000Z",
            ticketPrice: -100,
            totalSeats: 200
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT006"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation with zero total seats", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT007",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-10-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 0
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT007"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation with negative total seats", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT008",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-11-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: -10
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT008"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation with decimal total seats", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT009",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 10.5
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT009"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation when the event name is missing", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT010",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT010"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation when the event name is too short", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT011",
            name: "A",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT011"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation when the venue is missing", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT012",
            name: "Technology Conference",
            category: "Technology",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT012"
            }
        });

        expect(savedEvent).toBeNull();
    });



    it("should reject event creation when the category is missing", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT013",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT013"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation with an invalid date format", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT014",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "20-12-2027",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT014"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation when the event date is the current time", async () => {
        const token = generateAdminToken();

        // Capture the current time for this request.
        const currentTime = new Date().toISOString();

        const eventData = {
            eventCode: "EVT015",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: currentTime,
            ticketPrice: 199.99,
            totalSeats: 100
        };

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed"
        });

        const savedEvent = await prisma.event.findUnique({
            where: {
                eventCode: "EVT015"
            }
        });

        expect(savedEvent).toBeNull();
    });


    it("should reject event creation when the event code already exists", async () => {
        const token = generateAdminToken();

        const eventData = {
            eventCode: "EVT016",
            name: "Technology Conference",
            venue: "Tech Convention Centre",
            category: "Technology",
            dateTime: "2027-12-20T10:00:00.000Z",
            ticketPrice: 199.99,
            totalSeats: 100
        };

        // First request: create the event successfully.
        const firstResponse = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(firstResponse.status).toBe(201);

        // Second request: use the same event code.
        const secondResponse = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${token}`)
            .send(eventData);

        expect(secondResponse.status).toBe(409);

        expect(secondResponse.body).toEqual({
            success: false,
            message: "Event code already exists"
        });

        // Confirm that only one event was saved.
        const savedEvents = await prisma.event.findMany({
            where: {
                eventCode: "EVT016"
            }
        });

        expect(savedEvents).toHaveLength(1);
    });
});



describe("Get Events", () => {

    it("should allow an authenticated user to retrieve all events", async () => {
        const token = generateUserToken();

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Events retrieved successfully",
            data: expect.any(Array)
        });
    });


    it("should allow an ADMIN to retrieve all events", async () => {
        const token = generateAdminToken();

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Events retrieved successfully",
            data: expect.any(Array)
        });
    });


    it("should return events stored in the database", async () => {
        const token = generateUserToken();

        await prisma.event.create({
            data: {
                eventCode: "EVT017",
                name: "Java Developer Conference",
                venue: "LPU Convention Centre",
                category: "Technology",
                dateTime: new Date("2027-12-20T10:00:00.000Z"),
                ticketPrice: 499.99,
                totalSeats: 200,
                availableSeats: 200
            }
        });

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);

        expect(response.body.data[0]).toMatchObject({
            eventCode: "EVT017",
            name: "Java Developer Conference",
            venue: "LPU Convention Centre",
            category: "Technology",
            totalSeats: 200,
            availableSeats: 200
        });
    });


    it("should return events ordered by date from earliest to latest", async () => {
        const token = generateUserToken();

        // Insert events in reverse chronological order.
        await prisma.event.createMany({
            data: [
                {
                    eventCode: "EVT020",
                    name: "Future Conference",
                    venue: "Venue C",
                    category: "Technology",
                    dateTime: new Date("2027-12-20T10:00:00.000Z"),
                    ticketPrice: 499.99,
                    totalSeats: 100,
                    availableSeats: 100
                },
                {
                    eventCode: "EVT018",
                    name: "Earlier Conference",
                    venue: "Venue A",
                    category: "Technology",
                    dateTime: new Date("2027-06-20T10:00:00.000Z"),
                    ticketPrice: 299.99,
                    totalSeats: 100,
                    availableSeats: 100
                },
                {
                    eventCode: "EVT019",
                    name: "Middle Conference",
                    venue: "Venue B",
                    category: "Technology",
                    dateTime: new Date("2027-09-20T10:00:00.000Z"),
                    ticketPrice: 399.99,
                    totalSeats: 100,
                    availableSeats: 100
                }
            ]
        });

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(
            response.body.data.map(
                (event: { eventCode: string }) => event.eventCode
            )
        ).toEqual([
            "EVT018",
            "EVT019",
            "EVT020"
        ]);
    });


    it("should reject requests without an authentication token", async () => {
        const response = await request(app)
            .get("/api/events");

        expect(response.status).toBe(401);

        expect(response.body).toMatchObject({
            success: false,
            message: "Authentication required"
        });
    });


    it("should search events by name", async () => {
        const token = generateUserToken();

        await prisma.event.createMany({
            data: [
                {
                    eventCode: "EVT021",
                    name: "Java Developer Conference",
                    venue: "Venue A",
                    category: "Technology",
                    dateTime: new Date("2027-06-20T10:00:00.000Z"),
                    ticketPrice: 499.99,
                    totalSeats: 100,
                    availableSeats: 100
                },
                {
                    eventCode: "EVT022",
                    name: "Music Festival",
                    venue: "Venue B",
                    category: "Entertainment",
                    dateTime: new Date("2027-07-20T10:00:00.000Z"),
                    ticketPrice: 299.99,
                    totalSeats: 200,
                    availableSeats: 200
                }
            ]
        });

        const response = await request(app)
            .get("/api/events?search=Conference")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);

        expect(response.body.data[0]).toMatchObject({
            eventCode: "EVT021",
            name: "Java Developer Conference"
        });
    });


    it("should perform case-insensitive event name search", async () => {
        const token = generateUserToken();

        await prisma.event.create({
            data: {
                eventCode: "EVT023",
                name: "Java Developer Conference",
                venue: "Venue A",
                category: "Technology",
                dateTime: new Date("2027-08-20T10:00:00.000Z"),
                ticketPrice: 499.99,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Search using lowercase even though the event name
        // contains uppercase letters.
        const response = await request(app)
            .get("/api/events?search=conference")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);

        expect(response.body.data[0]).toMatchObject({
            eventCode: "EVT023",
            name: "Java Developer Conference"
        });
    });


    it("should return an empty array when no events match the search", async () => {
        const token = generateUserToken();

        await prisma.event.create({
            data: {
                eventCode: "EVT024",
                name: "Java Developer Conference",
                venue: "Venue A",
                category: "Technology",
                dateTime: new Date("2027-09-20T10:00:00.000Z"),
                ticketPrice: 499.99,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        const response = await request(app)
            .get("/api/events?search=Football")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toEqual([]);
    });



    it("should filter events by category", async () => {
        // Create an event belonging to the Technology category.
        await prisma.event.create({
            data: {
                eventCode: "TECH-001",
                name: "Java Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-06-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Create another event belonging to the Music category.
        await prisma.event.create({
            data: {
                eventCode: "MUSIC-001",
                name: "Rock Concert",
                venue: "Mumbai",
                category: "Music",
                dateTime: new Date("2027-07-15T10:00:00.000Z"),
                ticketPrice: 800,
                totalSeats: 200,
                availableSeats: 200
            }
        });

        // Request only Technology events.
        const response = await request(app)
            .get("/api/events?category=Technology")
            .set("Authorization", `Bearer ${generateUserToken()}`);

        // The API should return only the Technology event.
        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].name).toBe("Java Conference");
        expect(response.body.data[0].category).toBe("Technology");
    });



    it("should combine name search and category filters", async () => {
        // Matching both the name and category.
        await prisma.event.create({
            data: {
                eventCode: "TECH-002",
                name: "Java Developer Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Matches the name, but not the category.
        await prisma.event.create({
            data: {
                eventCode: "MUSIC-002",
                name: "Java Music Festival",
                venue: "Mumbai",
                category: "Music",
                dateTime: new Date("2027-09-15T10:00:00.000Z"),
                ticketPrice: 800,
                totalSeats: 200,
                availableSeats: 200
            }
        });

        // Matches the category, but not the name.
        await prisma.event.create({
            data: {
                eventCode: "TECH-003",
                name: "Cloud Computing Summit",
                venue: "Bangalore",
                category: "Technology",
                dateTime: new Date("2027-10-15T10:00:00.000Z"),
                ticketPrice: 600,
                totalSeats: 150,
                availableSeats: 150
            }
        });

        const response = await request(app)
            .get("/api/events?search=Java&category=Technology")
            .set("Authorization", `Bearer ${generateUserToken()}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].name).toBe("Java Developer Conference");
        expect(response.body.data[0].category).toBe("Technology");
    });


    it("should filter events by the entire calendar date", async () => {
        // Event on the requested date, in the morning.
        await prisma.event.create({
            data: {
                eventCode: "DATE-001",
                name: "Morning Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T09:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Event on the same date, in the evening.
        await prisma.event.create({
            data: {
                eventCode: "DATE-002",
                name: "Evening Concert",
                venue: "Mumbai",
                category: "Music",
                dateTime: new Date("2027-08-15T18:30:00.000Z"),
                ticketPrice: 800,
                totalSeats: 200,
                availableSeats: 200
            }
        });

        // Event on the previous date. It should not be returned.
        await prisma.event.create({
            data: {
                eventCode: "DATE-003",
                name: "Previous Day Event",
                venue: "Pune",
                category: "Technology",
                dateTime: new Date("2027-08-14T23:59:00.000Z"),
                ticketPrice: 400,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Event on the next date. It should not be returned.
        await prisma.event.create({
            data: {
                eventCode: "DATE-004",
                name: "Next Day Event",
                venue: "Chandigarh",
                category: "Music",
                dateTime: new Date("2027-08-16T00:00:00.000Z"),
                ticketPrice: 600,
                totalSeats: 150,
                availableSeats: 150
            }
        });

        const response = await request(app)
            .get("/api/events?date=2027-08-15")
            .set("Authorization", `Bearer ${generateUserToken()}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(2);

        const eventNames = response.body.data.map(
            (event: { name: string }) => event.name
        );

        expect(eventNames).toContain("Morning Conference");
        expect(eventNames).toContain("Evening Concert");
    });


    it("should combine name, category and date filters", async () => {
        // Matches all three filters.
        await prisma.event.create({
            data: {
                eventCode: "COMBO-001",
                name: "Java Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Matches name and category, but not date.
        await prisma.event.create({
            data: {
                eventCode: "COMBO-002",
                name: "Java Developer Meetup",
                venue: "Mumbai",
                category: "Technology",
                dateTime: new Date("2027-08-16T10:00:00.000Z"),
                ticketPrice: 600,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Matches name and date, but not category.
        await prisma.event.create({
            data: {
                eventCode: "COMBO-003",
                name: "Java Music Festival",
                venue: "Pune",
                category: "Music",
                dateTime: new Date("2027-08-15T15:00:00.000Z"),
                ticketPrice: 800,
                totalSeats: 200,
                availableSeats: 200
            }
        });

        const response = await request(app)
            .get("/api/events?search=Java&category=Technology&date=2027-08-15")
            .set("Authorization", `Bearer ${generateUserToken()}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].name).toBe("Java Technology Conference");
    });

    describe("query parameter validation", () => {
        it("should reject an invalid date query parameter with 400", async () => {
            const response = await request(app)
                .get("/api/events?date=not-a-date")
                .set("Authorization", `Bearer ${generateUserToken()}`);

            expect(response.status).toBe(400);
            expect(response.body).toEqual({
                success: false,
                message: "Validation failed"
            });
        });

        it("should reject an impossible calendar date query parameter with 400", async () => {
            const response = await request(app)
                .get("/api/events?date=2026-02-30")
                .set("Authorization", `Bearer ${generateUserToken()}`);

            expect(response.status).toBe(400);
            expect(response.body).toEqual({
                success: false,
                message: "Validation failed"
            });
        });

        it("should reject a repeated search query parameter with 400", async () => {
            const response = await request(app)
                .get("/api/events?search=a&search=b")
                .set("Authorization", `Bearer ${generateUserToken()}`);

            expect(response.status).toBe(400);
            expect(response.body).toEqual({
                success: false,
                message: "Validation failed"
            });
        });
    });
});




describe("Get Event By ID", () => {
    it("should retrieve an event by ID for an authenticated user", async () => {
        // Create an event in the test database.
        const event = await prisma.event.create({
            data: {
                eventCode: "GET-ID-001",
                name: "Java Developer Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Request the event using its database ID.
        const response = await request(app)
            .get(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateUserToken()}`);

        // Verify the response.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(event.id);
        expect(response.body.data.name).toBe("Java Developer Conference");
        expect(response.body.data.category).toBe("Technology");
    });
});



describe("Update Event", () => {
    it("should allow an admin to update an existing event", async () => {
        // Arrange: Create an event in the test database.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-001",
                name: "Old Event Name",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Send an update request as an admin.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-001",
                name: "Updated Event Name",
                venue: "Mumbai",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: Verify that the event was updated.
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Event updated successfully");
        expect(response.body.data.name).toBe("Updated Event Name");
        expect(response.body.data.venue).toBe("Mumbai");
        expect(Number(response.body.data.ticketPrice)).toBe(700);
    });


    it("should prevent a normal user from updating an event", async () => {
        // Arrange: Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-USER-001",
                name: "Original Event",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Try to update the event as a normal user.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateUserToken()}`)
            .send({
                eventCode: "UPDATE-USER-001",
                name: "Modified Event",
                venue: "Mumbai",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: The user should be denied access.
        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Access forbidden");
    });


    it("should reject event updates without an authentication token", async () => {
        // Arrange: Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-NO-AUTH-001",
                name: "Original Event",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Try to update without providing a token.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .send({
                eventCode: "UPDATE-NO-AUTH-001",
                name: "Modified Event",
                venue: "Mumbai",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: Authentication should be required.
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Authentication required");
    });

    it("should return 404 when updating a nonexistent event", async () => {
        const response = await request(app)
            .put("/api/events/550e8400-e29b-41d4-a716-446655440000")
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-MISSING-001",
                name: "Updated Event",
                venue: "Delhi",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Event not found");
    });


    it("should prevent reducing total seats below already booked seats", async () => {
        // Arrange: Create a user who has booked tickets.
        const user = await prisma.user.create({
            data: {
                name: "Test User",
                email: `seat-test-${Date.now()}@example.com`,
                passwordHash: "test-password-hash"
            }
        });

        // Create an event with 100 total seats and 80 available seats.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-SEATS-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 80
            }
        });

        // Record an actual booking of 20 tickets.
        await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 20,
                totalPrice: 10000
            }
        });

        // Act: Admin tries to reduce capacity to 10 seats.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-SEATS-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 10
            });

        // Assert: The update should be rejected.
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Total seats cannot be less than already booked seats"
        );
    });


    it("should preserve existing bookings when increasing event capacity", async () => {
        // Arrange: Create a user.
        const user = await prisma.user.create({
            data: {
                name: "Test User",
                email: `capacity-test-${Date.now()}@example.com`,
                passwordHash: "test-password-hash"
            }
        });

        // Create an event with 100 seats and 80 available seats.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-CAPACITY-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 80
            }
        });

        // Record a booking of 20 tickets.
        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 20,
                totalPrice: 10000
            }
        });

        // Act: Increase the event capacity from 100 to 150.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-CAPACITY-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: Verify the updated capacity and availability.
        expect(response.status).toBe(200);
        expect(response.body.data.totalSeats).toBe(150);
        expect(response.body.data.availableSeats).toBe(130);

        // Verify that the existing booking remains unchanged.
        const savedBooking = await prisma.booking.findUnique({
            where: {
                id: booking.id
            }
        });

        expect(savedBooking).not.toBeNull();
        expect(savedBooking?.tickets).toBe(20);
        expect(savedBooking?.status).toBe("CONFIRMED");
    });

    it("should reject updating an event with an existing event code", async () => {
        // Arrange: Create two events with different event codes.
        const firstEvent = await prisma.event.create({
            data: {
                eventCode: "UPDATE-DUP-001",
                name: "First Event",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        await prisma.event.create({
            data: {
                eventCode: "UPDATE-DUP-002",
                name: "Second Event",
                venue: "Mumbai",
                category: "Technology",
                dateTime: new Date("2027-09-15T10:00:00.000Z"),
                ticketPrice: 600,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Try to assign the second event's code to the first event.
        const response = await request(app)
            .put(`/api/events/${firstEvent.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-DUP-002",
                name: "Updated First Event",
                venue: "Delhi",
                category: "Technology",
                dateTime: "2027-10-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: The duplicate event code should be rejected.
        expect(response.status).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Event code already exists");
    });


    it("should reject updating an event with a past date", async () => {
        // Arrange: Create an existing event.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-PAST-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Try to update the event with a past date.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-PAST-001",
                name: "Updated Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: "2025-01-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: The update should be rejected.
        expect(response.status).toBe(400);
    });

    it.each([0, -100])(
        "should reject updating an event with ticket price %s",
        async (ticketPrice) => {
            // Arrange: Create an existing event.
            const event = await prisma.event.create({
                data: {
                    eventCode: "UPDATE-PRICE-001",
                    name: "Technology Conference",
                    venue: "Delhi",
                    category: "Technology",
                    dateTime: new Date("2027-08-15T10:00:00.000Z"),
                    ticketPrice: 500,
                    totalSeats: 100,
                    availableSeats: 100
                }
            });

            // Act: Try to update with an invalid ticket price.
            const response = await request(app)
                .put(`/api/events/${event.id}`)
                .set("Authorization", `Bearer ${generateAdminToken()}`)
                .send({
                    eventCode: "UPDATE-PRICE-001",
                    name: "Updated Conference",
                    venue: "Delhi",
                    category: "Technology",
                    dateTime: "2027-09-15T10:00:00.000Z",
                    ticketPrice,
                    totalSeats: 150
                });

            // Assert: Invalid prices should be rejected.
            expect(response.status).toBe(400);
        }
    );

    it.each([0, -10, 10.5])(
        "should reject updating an event with total seats %s",
        async (totalSeats) => {
            // Arrange: Create an existing event.
            const event = await prisma.event.create({
                data: {
                    eventCode: "UPDATE-SEATS-INVALID-001",
                    name: "Technology Conference",
                    venue: "Delhi",
                    category: "Technology",
                    dateTime: new Date("2027-08-15T10:00:00.000Z"),
                    ticketPrice: 500,
                    totalSeats: 100,
                    availableSeats: 100
                }
            });

            // Act: Try to update with an invalid seat count.
            const response = await request(app)
                .put(`/api/events/${event.id}`)
                .set("Authorization", `Bearer ${generateAdminToken()}`)
                .send({
                    eventCode: "UPDATE-SEATS-INVALID-001",
                    name: "Updated Conference",
                    venue: "Delhi",
                    category: "Technology",
                    dateTime: "2027-09-15T10:00:00.000Z",
                    ticketPrice: 700,
                    totalSeats
                });

            // Assert: Invalid seat counts should be rejected.
            expect(response.status).toBe(400);
        }
    );


    it("should reject updating an event when the name is missing", async () => {
        // Arrange: Create an existing event.
        const event = await prisma.event.create({
            data: {
                eventCode: "UPDATE-MISSING-NAME-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Send an update request without the event name.
        const response = await request(app)
            .put(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`)
            .send({
                eventCode: "UPDATE-MISSING-NAME-001",
                venue: "Mumbai",
                category: "Technology",
                dateTime: "2027-09-15T10:00:00.000Z",
                ticketPrice: 700,
                totalSeats: 150
            });

        // Assert: The request should be rejected.
        expect(response.status).toBe(400);
    });
});



describe("Delete Event", () => {

    it("should allow an admin to delete an event", async () => {
        // Arrange: Create an event in the database.
        const event = await prisma.event.create({
            data: {
                eventCode: "DELETE-EVENT-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Send a DELETE request as an admin.
        const response = await request(app)
            .delete(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`);

        // Assert: The API should confirm successful deletion.
        expect(response.status).toBe(200);

        // Verify that the event no longer exists in the database.
        const deletedEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(deletedEvent).toBeNull();
    });

    it("should prevent a normal user from deleting an event", async () => {
        // Arrange: Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: "DELETE-EVENT-USER-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Attempt to delete the event as a normal user.
        const response = await request(app)
            .delete(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateUserToken()}`);

        // Assert: Access should be forbidden.
        expect(response.status).toBe(403);

        // Verify that the event still exists.
        const existingEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(existingEvent).not.toBeNull();
    });

    it("should reject deleting an event without an authentication token", async () => {
        // Arrange: Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: "DELETE-EVENT-NO-AUTH-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 100
            }
        });

        // Act: Attempt to delete without providing a token.
        const response = await request(app)
            .delete(`/api/events/${event.id}`);

        // Assert: Authentication should be required.
        expect(response.status).toBe(401);

        // Verify that the event still exists.
        const existingEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(existingEvent).not.toBeNull();
    });

    it("should return 404 when deleting a nonexistent event", async () => {
        // Use an ID that does not exist in the database.
        const nonexistentId = "00000000-0000-4000-8000-000000000000";

        // Attempt to delete the nonexistent event as an admin.
        const response = await request(app)
            .delete(`/api/events/${nonexistentId}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`);

        // The API should return Not Found.
        expect(response.status).toBe(404);

        expect(response.body.message).toBe("Event not found");
    });

    it("should prevent deleting an event that has bookings", async () => {
        // Arrange: Create a user.
        const user = await prisma.user.create({
            data: {
                name: "Test User",
                email: `delete-booking-${Date.now()}@example.com`,
                passwordHash: "test-password-hash"
            }
        });

        // Create an event.
        const event = await prisma.event.create({
            data: {
                eventCode: "DELETE-EVENT-WITH-BOOKING-001",
                name: "Technology Conference",
                venue: "Delhi",
                category: "Technology",
                dateTime: new Date("2027-08-15T10:00:00.000Z"),
                ticketPrice: 500,
                totalSeats: 100,
                availableSeats: 90
            }
        });

        // Create a booking associated with the user and event.
        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 10,
                totalPrice: 5000
            }
        });

        // Act: Attempt to delete the event as an admin.
        const response = await request(app)
            .delete(`/api/events/${event.id}`)
            .set("Authorization", `Bearer ${generateAdminToken()}`);

        // Assert: Deletion should be rejected.
        expect(response.status).toBe(409);

        // Verify that the event still exists.
        const existingEvent = await prisma.event.findUnique({
            where: {
                id: event.id
            }
        });

        expect(existingEvent).not.toBeNull();

        // Verify that the booking still exists.
        const existingBooking = await prisma.booking.findUnique({
            where: {
                id: booking.id
            }
        });

        expect(existingBooking).not.toBeNull();
    });

});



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
