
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

