
import express, { Application } from "express";
import cors from "cors";

// Create the Express application instance.
// This application will hold our middleware and API routes.
const app: Application = express();

// Enable JSON request-body parsing.
// This allows us to access incoming JSON using req.body.
app.use(express.json());

// Enable Cross-Origin Resource Sharing.
// This will allow our React frontend to communicate with the backend.
app.use(cors());

// Basic health-check endpoint.
// Useful for checking whether the backend server is running.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running!"
  });
});

// Export the application so that server.ts and our tests can use it.
export default app;
