const express = require("express");
const multer = require("multer");
const axios = require("axios");
require("dotenv").config();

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

/* ---------- POST /api/vision ---------- */
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const apiKey = process.env.VISION_API_KEY;

    /* --------- MULTIPLE ITEMS (JSON) --------- */
    if (req.body.items) {
      const items = typeof req.body.items === "string"
        ? JSON.parse(req.body.items)
        : req.body.items;

      const results = [];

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

        results.push({
          label,
          color: colorData ? rgbToHex(colorData) : "#000000",
          safeSearch: annotations.safeSearchAnnotation || {},
        });
      }

      return res.json({
        dominantColors: results.map((r) => r.color),
        labels: results.map((r) => r.label),
        safeSearch: results.map((r) => r.safeSearch),
      });
    }

    /* --------- SINGLE FULL OUTFIT (FormData) --------- */
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    const base64Image = req.file.buffer.toString("base64");

    const response = await axios.post(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        requests: [
          {
            image: { content: base64Image },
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
    const colors = annotations.imagePropertiesAnnotation?.dominantColors?.colors || [];
    const hexColors = colors.slice(0, 4).map(({ color }) => rgbToHex(color));
    const topLabel = annotations.labelAnnotations?.[0]?.description || "Unknown";
    const safeSearch = annotations.safeSearchAnnotation || {};

    res.json({
      dominantColors: hexColors,
      label: topLabel,
      safeSearch,
    });
  } catch (err) {
    console.error("Vision API error:", err.response?.data || err.message);
    res.status(500).json({ error: "Vision API failed", details: err.message });
  }
});

module.exports = router;
