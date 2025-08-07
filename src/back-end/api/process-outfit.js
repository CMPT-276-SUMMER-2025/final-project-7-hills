const express = require("express");
const multer = require("multer");
const axios = require("axios");


// Import necessary services
const geminiService = require("../services/geminiService");
const photoRoomService = require("../services/photoRoomService");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

/* ---------- Helper: RGB to Hex ---------- */
function rgbToHex({ red = 0, green = 0, blue = 0 }) {
  return (
    "#" +
    [red, green, blue]
      .map((val) => Math.round(val).toString(16).padStart(2, "0"))
      .join("")
  );
}

/* ---------- Helper: Check for white/near-white color ---------- */
const isWhiteOrNearWhite = (r, g, b) => {
  const threshold = 240;
  return r > threshold && g > threshold && b > threshold;
};

/* ---------- POST /api/process-outfit ---------- */
router.post("/", upload.single("image"), async (req, res) => {
  try {
    console.log("🔐 VISION_API_KEY loaded?", !!process.env.VISION_API_KEY);
    const apiKey = process.env.VISION_API_KEY;

    /* --------- MULTIPLE ITEMS (JSON) --------- */
    // This block will NOT use PhotoRoom, as per your requirement.
    if (req.body.items) {
      const items = typeof req.body.items === "string"
        ? JSON.parse(req.body.items)
        : req.body.items;

      const allDominantColorsFromItems = [];
      const allLabelsFromItems = [];
      const allSafeSearchFromItems = [];

      for (const { label, image } of items) {
        const response = await axios.post(
          `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
          {
            requests: [
              {
                image: { content: image },
                features: [
                  { type: "IMAGE_PROPERTIES" },
                  { type: "LABEL_DETECTION" },
                  { type: "SAFE_SEARCH_DETECTION" },
                ],
              },
            ],
          }
        );

        const annotations = response.data.responses[0];
        const colorData = annotations.imagePropertiesAnnotation?.dominantColors?.colors?.[0]?.color;
        const topLabel = annotations.labelAnnotations?.[0]?.description || "Unknown";
        const safeSearchItem = annotations.safeSearchAnnotation || {};

        if (colorData) {
          allDominantColorsFromItems.push(rgbToHex(colorData));
        }
        allLabelsFromItems.push(label || topLabel);
        allSafeSearchFromItems.push(safeSearchItem);
      }

      let geminiAnalysis;
      try {
        geminiAnalysis = await geminiService.analyzeOutfitColors(allDominantColorsFromItems);
      } catch (geminiError) {
        console.error("Gemini API analysis failed for multiple items in process-outfit.js:", geminiError.message);
        throw geminiError;
      }

      return res.json({
        message: "Outfit processing successful for multiple items.",
        vision: {
          dominantColors: allDominantColorsFromItems,
          labels: allLabelsFromItems,
          safeSearch: allSafeSearchFromItems.reduce((acc, current) => {
            for (const key in current) {
              if (current[key] === "LIKELY" || current[key] === "VERY_LIKELY") {
                acc[key] = "LIKELY";
              } else if (!acc[key]) {
                acc[key] = current[key];
              }
            }
            return acc;
          }, {}),
        },
        gemini: geminiAnalysis,
      });
    }

    /* --------- FULL OUTFIT (FormData) --------- */
    // This block WILL use PhotoRoom.
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    const originalImageBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    // --- Step 1: Background Removal using PhotoRoom ---
    let processedImageBuffer;
    try {
      processedImageBuffer = await photoRoomService.removeBackground(originalImageBuffer, mimeType);
    } catch (photoRoomError) {
      console.error("PhotoRoom background removal failed:", photoRoomError.message);
      return res.status(500).json({ error: "Failed to process outfit (PhotoRoom).", details: photoRoomError.message });
    }

    // Convert processed image buffer to base64 for Vision API
    const base64ImageForVision = processedImageBuffer.toString("base64");


    // --- Step 2: Google Cloud Vision API (using processed image) ---
    const response = await axios.post(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        requests: [
          {
            image: { content: base64ImageForVision },
            features: [
              { type: "IMAGE_PROPERTIES" },
              { type: "LABEL_DETECTION" },
              { type: "SAFE_SEARCH_DETECTION" },
            ],
          },
        ],
      }
    );

    const annotations = response.data.responses[0];
    const allDominantColors = annotations.imagePropertiesAnnotation?.dominantColors?.colors?.slice(0, 10) || [];

    const filteredDominantColors = allDominantColors.filter(color => {
      const rgb = color.color;
      const isWhite = isWhiteOrNearWhite(rgb.red || 0, rgb.green || 0, rgb.blue || 0);
      return !isWhite;
    });

    let finalDominantColorsRaw;
    if (filteredDominantColors.length === 0 && allDominantColors.length > 0) {
      finalDominantColorsRaw = allDominantColors.slice(0, 4);
    } else {
      // RE-INTRODUCED: Slice to limit to top 4 colors after filtering
      finalDominantColorsRaw = filteredDominantColors.slice(0, 4);
    }

    const dominantColorsHex = finalDominantColorsRaw.map(color => rgbToHex(color.color));
    const labels = annotations.labelAnnotations || [];
    const safeSearch = annotations.safeSearchAnnotation || {};

    let geminiAnalysis;
    try {
      geminiAnalysis = await geminiService.analyzeOutfitColors(dominantColorsHex);
    } catch (geminiError) {
      console.error("Gemini API analysis failed for single outfit in process-outfit.js:", geminiError.message);
      throw geminiError;
    }

    res.json({
      message: "Outfit processing successful.",
      vision: {
        dominantColors: dominantColorsHex,
        labels: labels.map(l => l.description),
        safeSearch: safeSearch,
      },
      gemini: geminiAnalysis,
    });

  } catch (err) {
    console.error("API error in /api/process-outfit route:", err.response?.data || err.message);
    res.status(500).json({ error: "Outfit processing failed.", details: err.message });
  }
});

module.exports = router;
