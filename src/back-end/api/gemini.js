const express = require("express");
const router = express.Router();

// Import the Gemini service - path adjusted as services is now under back-end
const geminiService = require("../services/geminiService");

// Define a POST route for Gemini analysis
router.post("/", async (req, res) => {
  try {
    // Dummy dominant colors for testing purposes
    const dominantColors = req.body.colors || ["#FF5733", "#33FF57", "#3357FF"];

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
