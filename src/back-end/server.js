require("dotenv").config({ path: "../../.env" }); // Load environment variables from .env, specifying the path

const express = require("express");
const cors = require("cors");
const visionRoutes = require("./api/vision"); // Import your Vision API route
const geminiRoutes = require("./api/gemini"); // Import your new Gemini API route

const app = express();

// Middleware
app.use(cors());               // Allow cross-origin requests from frontend
app.use(express.json());       // Parse JSON bodies

// Route for image analysis (Vision API)
app.use("/api/vision", visionRoutes);

// New route for Gemini API
app.use("/api/gemini", geminiRoutes); // Use the new Gemini API route

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
