const express = require("express");
const multer = require("multer");
const axios = require("axios");
require("dotenv").config();

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    const base64Image = req.file.buffer.toString("base64");

    const response = await axios.post(
      `https://vision.googleapis.com/v1/images:annotate?key=${process.env.VISION_API_KEY}`,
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
    const labels = annotations.labelAnnotations || [];
    const safeSearch = annotations.safeSearchAnnotation || {};

    const hexColors = colors.slice(0, 4).map(({ color }) => {
      const { red = 0, green = 0, blue = 0 } = color;
      return (
        "#" +
        [red, green, blue]
          .map(val => Math.round(val).toString(16).padStart(2, "0"))
          .join("")
      );
    });

    const topLabel = labels.length > 0 ? labels[0].description : "Unknown";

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
