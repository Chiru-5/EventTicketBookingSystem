
import dotenv from "dotenv";
import app from "./app";

// Load environment variables from the .env file.
dotenv.config();

// Get the port from environment variables.
// Use 5000 as the default port if PORT is not configured.
const PORT = process.env.PORT || 5000;

// Start the Express server and listen for incoming requests.
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
