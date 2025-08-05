const express = require("express");
const multer = require("multer"); // For handling image uploads

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store uploaded files in memory

// Import service modules
const photoRoomService = require("../services/photoRoomService");
const visionService = require("../services/visionService");
const geminiService = require("../services/geminiService");

// Main route for processing an outfit
router.post("/", upload.single("image"), async (req, res) => {
  console.log("--- API Call Received: /api/process-outfit ---");
  try {
    if (!req.file) {
      console.log("Error: No image uploaded.");
      return res.status(400).json({ error: "No image uploaded." });
    }

    console.log("Image received. MIME Type:", req.file.mimetype);
    const imageDataBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    // --- Step 1: Background Removal using PhotoRoom ---
    console.log("Attempting PhotoRoom background removal...");
    let processedImageBuffer;
    try {
      processedImageBuffer = await photoRoomService.removeBackground(imageDataBuffer, mimeType);
      console.log("PhotoRoom background removal successful. Processed image buffer obtained.");
    } catch (photoRoomError) {
      console.error("PhotoRoom background removal failed:", photoRoomError.message);
      return res.status(500).json({ error: "Failed to process outfit (PhotoRoom).", details: photoRoomError.message });
    }


    // --- Step 2: Google Cloud Vision API ---
    console.log("Attempting Google Cloud Vision analysis...");
    let visionResults;
    try {
      visionResults = await visionService.analyzeImage(processedImageBuffer);
      console.log("Google Cloud Vision analysis successful.");
    } catch (visionError) {
      console.error("Google Cloud Vision analysis failed:", visionError.message);
      return res.status(500).json({ error: "Failed to process outfit (Vision API).", details: visionError.message });
    }

    const { dominantColors, labels, safeSearch } = visionResults;

    // Check for safe search violations
    console.log("Checking safe search results:", safeSearch);
    if (safeSearch.adult === "LIKELY" || safeSearch.adult === "VERY_LIKELY" ||
        safeSearch.medical === "LIKELY" || safeSearch.medical === "VERY_LIKELY" ||
        safeSearch.racy === "LIKELY" || safeSearch.racy === "VERY_LIKELY" ||
        safeSearch.violence === "LIKELY" || safeSearch.violence === "VERY_LIKELY") {
        console.log("Image content deemed unsafe or inappropriate.");
        return res.status(400).json({ error: "Image content deemed unsafe or inappropriate." });
    }

    // --- Step 3: Gemini API Analysis ---
    console.log("Attempting Gemini API analysis...");
    let geminiAnalysis;
    try {
      geminiAnalysis = await geminiService.analyzeOutfitColors(dominantColors);
      console.log("Gemini API analysis successful.");
    } catch (geminiError) {
      console.error("Gemini API analysis failed:", geminiError.message);
      return res.status(500).json({ error: "Failed to process outfit (Gemini API).", details: geminiError.message });
    }

    // --- Final Response ---
    console.log("Sending final successful response.");
    res.json({
      message: "Outfit processing (PhotoRoom, Vision, and Gemini integrated).",
      originalImageMimeType: mimeType,
      processedImagePreview: processedImageBuffer.toString('base64').substring(0, 100) + '...',
      vision: {
        dominantColors: dominantColors,
        labels: labels.map(l => l.description),
        safeSearch: safeSearch,
      },
      gemini: geminiAnalysis,
    });

  } catch (error) {
    // This catch block is for unexpected errors not caught by specific API service try/catch
    console.error("Unhandled error in /api/process-outfit route:", error);
    res.status(500).json({ error: "Failed to process outfit (Unhandled Error).", details: error.message });
  } finally {
    console.log("--- API Call Finished ---");
  }
});

module.exports = router;
