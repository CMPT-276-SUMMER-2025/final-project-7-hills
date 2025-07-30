const express = require("express");
const router = express.Router();

// Import the Gemini service we just created
const geminiService = require("../../../services/geminiService"); // Path from api/ to services/

// Define a POST route for Gemini analysis
// For now, we'll use dummy colors as input, as Vision API isn't integrated yet.
router.post("/", async (req, res) => {
  try {
    // Dummy dominant colors for testing purposes
    // In a real scenario, these would come from the Vision API analysis
    const dominantColors = req.body.colors || ["#FF5733", "#33FF57", "#3357FF"]; // Example colors if none provided

    // Call the Gemini service to analyze the colors
    const geminiAnalysis = await geminiService.analyzeOutfitColors(dominantColors);

    // Send the Gemini's analysis back to the client
    res.json({
      message: "Gemini API analysis successful!",
      analysis: geminiAnalysis,
    });

  } catch (error) {
    console.error("Error in /api/gemini route:", error);
    res.status(500).json({
      error: "Gemini API analysis failed",
      details: error.message,
    });
  }
});

module.exports = router;
