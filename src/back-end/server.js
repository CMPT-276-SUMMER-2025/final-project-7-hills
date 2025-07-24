require("dotenv").config(); // Load environment variables from .env

const express = require("express");
const cors = require("cors");
const visionRoutes = require("./api/vision"); // Import your Vision API route

const app = express();

// Middleware
app.use(cors());               // Allow cross-origin requests from frontend
app.use(express.json());       // Parse JSON bodies

// Route for image analysis
app.use("/api/vision", visionRoutes);

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
