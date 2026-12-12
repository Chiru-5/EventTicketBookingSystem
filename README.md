# Event Ticket Booking System

A full-stack web application for browsing events, booking tickets, managing bookings, and administering event listings. The application uses React and TypeScript for the frontend, Node.js and Express for the backend, and PostgreSQL for persistent data storage.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running Tests](#running-tests)
- [Security](#security)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)

## Project Overview

The Event Ticket Booking System allows users to create accounts, log in, browse available events, book tickets, and manage their bookings.

It also provides an administrator interface for managing events. Administrators can create new events, update existing events, and delete events when deletion is permitted.

The application follows a layered backend architecture to separate routing, request handling, business logic, and database operations.

The project was developed using a Test-Driven Development (TDD) approach, following the Red-Green-Refactor cycle for multiple backend and frontend features.

## Features

### User Features

- User registration and login.
- JWT-based authentication.
- Persistent login sessions.
- Browse available events.
- Search events by name.
- Filter events by category and date.
- View individual event details.
- Book event tickets.
- View booking history.
- View individual booking details.
- Cancel eligible bookings.
- Restore available seats after successful cancellation.

### Administrator Features

- Administrator-only dashboard.
- Create new events.
- Update existing events.
- Delete events when deletion is permitted.
- Manage event information and ticket availability.

### Booking Rules

- A booking is associated with a user and an event.
- Users must provide a valid ticket quantity.
- Available seats are checked before booking.
- The total booking price is calculated using the event's ticket price.
- Booking operations use database transactions to protect seat availability.
- Cancellation is permitted only when more than 12 hours remain before the event.
- Successfully cancelled bookings restore the corresponding seats.
- A booking cannot be cancelled again after it has already been cancelled.

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Building the user interface |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Tailwind CSS 4 | Styling and responsive layouts |
| React Router DOM | Client-side navigation |
| Axios | Backend API communication |
| Jest | Unit and component testing |
| React Testing Library | Testing React components |
| Playwright | End-to-end testing |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | Backend API framework |
| TypeScript | Type safety |
| Prisma ORM | Database access |
| PostgreSQL | Relational database |
| Zod | Request validation |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Helmet | HTTP security headers |
| express-rate-limit | Authentication request rate limiting |
| Jest | Backend testing |
| Supertest | HTTP API testing |

## Project Architecture

### Backend Architecture

The backend follows a layered architecture.

The main request flow is:

**Routes → Middleware → Controllers → Services → Repositories → Database**

Each layer has a separate responsibility.

| Layer | Responsibility |
|---|---|
| Routes | Defines API endpoints and connects middleware with controllers |
| Middleware | Handles authentication, authorization, validation, rate limiting, and other request processing |
| Controllers | Handles HTTP requests and responses |
| Services | Contains business rules and coordinates application operations |
| Repositories | Handles database queries and persistence |
| Database | Stores application data in PostgreSQL |

The backend is divided into three main modules:

- `auth` – registration, login, and authentication-related operations.
- `event` – event creation, retrieval, updating, and deletion.
- `booking` – ticket booking, booking retrieval, and cancellation.

### Frontend Architecture

The frontend uses React components and pages to organize the application.

Main areas include:

- `context/` – authentication state management.
- `services/` – API communication and token storage.
- `components/` – reusable UI components and route guards.
- `pages/` – application pages such as Events, Login, Register, and MyBookings.

Protected routes restrict access to authenticated users, while administrator routes restrict access to users with the ADMIN role.

## Database Design

The application uses PostgreSQL with Prisma ORM.

There are three primary models.

### User

Stores registered user information.

| Field | Description |
|---|---|
| id | Unique user identifier |
| name | User's name |
| email | Unique email address |
| passwordHash | Hashed password |
| role | USER or ADMIN |
| createdAt | Account creation date |

### Event

Stores event information.

| Field | Description |
|---|---|
| id | Unique event identifier |
| eventCode | Unique event code |
| name | Event name |
| venue | Event location |
| category | Event category |
| dateTime | Event date and time |
| ticketPrice | Price per ticket |
| totalSeats | Total number of seats |
| availableSeats | Remaining available seats |
| createdAt | Event creation date |

### Booking

Stores ticket booking information.

| Field | Description |
|---|---|
| id | Unique booking identifier |
| userId | User associated with the booking |
| eventId | Event associated with the booking |
| tickets | Number of tickets booked |
| totalPrice | Total booking price |
| status | CONFIRMED or CANCELLED |
| bookedAt | Booking date and time |

### Relationships

- One user can have multiple bookings.
- One event can have multiple bookings.
- Each booking belongs to one user and one event.

The database schema also defines unique constraints, foreign keys, and indexes to support data integrity and querying.

## API Documentation

All API routes use the `/api` prefix.

### Health

| Method | Endpoint | Authentication |
|---|---|---|
| GET | `/api/health` | Public |

### Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |

Registration request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "your-password"
}
```

### Events

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/events` | Authenticated | Retrieve events |
| GET | `/api/events/:id` | Authenticated | Retrieve an event by ID |
| POST | `/api/events` | ADMIN | Create an event |
| PUT | `/api/events/:id` | ADMIN | Update an event |
| DELETE | `/api/events/:id` | ADMIN | Delete an event |

The event listing endpoint supports these query parameters:

| Parameter | Description |
|---|---|
| `search` | Search events by name |
| `category` | Filter events by category |
| `date` | Filter events by date |

Example:

```text
GET /api/events?search=concert&category=Music
```

### Bookings

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/bookings` | Authenticated | Retrieve the current user's bookings |
| GET | `/api/bookings/:id` | Authenticated | Retrieve a booking by ID |
| POST | `/api/bookings` | Authenticated | Create a ticket booking |
| PATCH | `/api/bookings/:id/cancel` | Authenticated | Cancel an eligible booking |

Booking request:

```json
{
  "eventId": "your-event-id",
  "tickets": 2
}
```

Protected endpoints require a JWT access token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

**Note:** This documentation describes the endpoints currently implemented in the application. Some endpoint paths and search capabilities differ from those listed in the original assignment.

## Getting Started

Follow these steps to run the application locally on Windows.

### Prerequisites

Install the following:

- Node.js and npm.
- PostgreSQL.
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/Chiru-5/EventTicketBookingSystem
cd EventTicketBookingSystem
```

Replace the repository URL with the actual public repository URL before publishing this README.

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm ci
```

Create a `.env` file in the backend directory and configure the required environment variables.

Generate the Prisma client:

```bash
npx prisma generate
```

Run the database migrations:

```bash
npx dotenv run -f .env -- npx prisma migrate deploy
```

Start the backend development server:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm ci
```

Start the frontend development server:

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

### 4. Administrator Access

Newly registered users receive the USER role by default.

To use the administrator dashboard in a local development environment, an account must be assigned the ADMIN role in the PostgreSQL database.

After the role is updated, log out and log in again so the application receives the updated authentication information.

No administrator seed script is currently documented as part of the project.

## Environment Variables

Create the required environment files locally. Do not commit secret values to Git.

### Backend

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `PORT` | Backend server port |
| `CORS_ORIGIN` | Allowed frontend origin |
| `NODE_ENV` | Application environment |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL |

The frontend API URL defaults to:

```text
http://localhost:5000/api
```

The actual values should be configured for your own local environment.

## Running Tests

The project includes backend unit and integration tests, frontend component tests, and Playwright end-to-end tests.

### Backend Tests

Navigate to the backend directory:

```bash
cd backend
```

Run:

```bash
npx dotenv run -f .env.test -q -- npx jest --runInBand
```

Run with coverage:

```bash
npx dotenv run -f .env.test -q -- npx jest --runInBand --coverage
```

Build the backend:

```bash
npm run build
```

The backend test configuration contains 10 test suites.

Latest recorded test result:

- 10 test suites passed.
- 146 tests passed.

### Frontend Tests

Navigate to the frontend directory:

```bash
cd frontend
```

Run:

```bash
npx jest --runInBand
```

Run with coverage:

```bash
npx jest --runInBand --coverage
```

Build the frontend:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

Latest recorded frontend test result:

- 12 test suites passed.
- 83 tests passed.
- Statement coverage: 86.39%.
- Line coverage: 89.04%.

### Playwright End-to-End Tests

The project contains two Playwright configurations.

**Mocked E2E tests**

```bash
npx playwright test
```

These tests use mocked API responses to test frontend user and administrator journeys.

Latest recorded result: 5 tests passed, covering 8 journeys.

**Real Full-Stack Integration E2E tests**

```bash
npm run test:e2e:integration
```

These tests run against the actual backend and frontend with an isolated test database.

Latest recorded result: 5 tests passed.

**Test result note:** These are the latest recorded results from the development process. Run the complete test suite again before submission to generate a fresh final test report.

## Security

The application includes the following security measures:

- Password hashing using bcryptjs.
- JWT-based authentication with a one-day token expiry.
- Role-based access control for administrator routes.
- Ownership checks for booking operations.
- Zod request validation.
- Helmet security headers.
- CORS origin allowlisting.
- Rate limiting on registration and login endpoints.
- Typed application error handling.
- Database transactions for booking and cancellation operations.
- Conditional database updates to protect seat availability.
- Environment files excluded from Git.

Authentication rate limits:

| Endpoint | Limit |
|---|---|
| Login | 20 failed requests per 15 minutes |
| Registration | 30 requests per 15 minutes |

The rate limiter currently uses an in-memory store. For a multi-instance production deployment, a shared store would be needed.

## Screenshots

Application screenshots will be added here after capturing them from the running application.

Planned screenshots:

1. Login page.
2. Registration page.
3. Events dashboard.
4. Event details and ticket booking.
5. My Bookings page.
6. Administrator dashboard.
7. Event creation and editing form.

## My AI Usage

AI tools were used during the development process as learning and development assistants.

### Tools Used

- **ChatGPT:** Used for understanding concepts, discussing architecture decisions, reviewing implementation approaches, explaining errors, and supporting the development and testing process.
- **Antigravity:** Used as an AI-assisted development environment to inspect the project, work through implementation tasks, and review project changes.

### How AI Was Used

AI assistance was used for:

- Understanding the requirements and breaking the project into smaller tasks.
- Comparing backend architecture approaches and discussing trade-offs.
- Learning TypeScript, Express, Prisma, React, and testing concepts.
- Understanding Test-Driven Development and the Red-Green-Refactor cycle.
- Investigating errors and debugging implementation issues.
- Reviewing API design, validation, authentication, and security decisions.
- Preparing and reviewing automated tests.
- Inspecting project structure and preparing documentation.

### Reflection

Using AI tools helped me understand unfamiliar concepts and approach the project in smaller, manageable steps. Instead of treating AI-generated suggestions as automatically correct, I reviewed the proposed solutions, tested the implementation, and investigated errors during development.

This process helped me improve my understanding of backend architecture, frontend integration, database transactions, authentication, automated testing, and secure API development.

**AI collaboration and commit history:** The existing Git history does not contain `Co-authored-by` trailers. The original commit history has been preserved and has not been rewritten.

**Conversation history:** Original AI conversation exports are included in the root `prompts/` directory:

- `prompts/Event Booking Roadmap.md` — project-specific discussions and decisions.
- `prompts/TypeScript Basics Guide.md` — supporting TypeScript and backend learning discussions.

These files are preserved as conversation exports and have not been recreated as summaries.