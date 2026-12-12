
import express, { Application } from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import errorHandler from "./middlewares/error.middleware";
import eventRoutes from "./modules/event/event.routes";
import bookingRoutes from "./modules/booking/booking.routes";

const app: Application = express();

app.use(express.json());
app.use(cors());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running!"
  });
});

// Authentication routes.
app.use("/api/auth", authRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/bookings", bookingRoutes);

// Error handler must come after routes.
app.use(errorHandler);

export default app;
