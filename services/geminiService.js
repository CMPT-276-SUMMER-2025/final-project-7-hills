const axios = require("axios"); // For making HTTP requests
// REMOVED: require("dotenv").config({ path: "../../.env" }); // This should only be in server.js

// Get the Gemini API key from environment variables
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

// --- START DEBUGGING LOG ---
console.log("\n--- Gemini Service Debugging (Initialization) ---");
console.log("GEMINI_API_KEY (from process.env in service):", GEMINI_API_KEY ? "Loaded (starts with: " + GEMINI_API_KEY.substring(0, 5) + "...)" : "NOT LOADED");
console.log("--- End Gemini Service Debugging (Initialization) ---\n");
// --- END DEBUGGING LOG ---

/**
 * Analyzes outfit colors using the Gemini API to provide harmony score,
 * classical color scheme, rationale, accent color suggestions, and warm/cool balance.
 * @param {string[]} dominantColors - An array of hex color strings (e.g., ["#FF0000", "#00FF00"]).
 * @returns {Promise<Object>} An object containing harmonyScore, classicalScheme, rationale, accentColors, accentTip, warmCoolBalance.
 * @throws {Error} If the API key is not configured or the API call fails.
 */
async function analyzeOutfitColors(dominantColors) {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured. Please check your .env file.");
  }
  if (!dominantColors || dominantColors.length === 0) {
    throw new Error("No dominant colors provided for Gemini analysis.");
  }

  // Construct a detailed prompt for Gemini 1.5 Pro
  const prompt = `Analyze the color harmony of an outfit with the following dominant colors (in hex codes): ${dominantColors.join(", ")}.
  Provide the following information in a JSON format:
  {
    "harmonyScore": [integer 0-100, where 100 is perfect harmony],
    "classicalScheme": "[name of the closest classical color scheme, e.g., 'Monochromatic', 'Analogous', 'Complementary', 'Triadic', 'Split Complementary', 'Tetradic', 'Neutral', 'Achromatic', 'No Clear Scheme']",
    "rationale": "[brief explanation of why the colors work or don't work together, referencing the classical scheme or general color theory principles]",
    "accentColors": [array of 1-3 suggested hex codes for accent colors if harmonyScore is less than 80, otherwise an empty array],
    "accentTip": "[a brief tip on how to use the accent colors, if accentColors is not empty, otherwise an empty string]",
    "warmCoolBalance": [integer percentage 0-100, where 0 is purely cool, 50 is balanced, and 100 is purely warm]
  }
  Focus on practical fashion advice.`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    generationConfig: {
      responseMimeType: "application/json", // Request JSON output
      responseSchema: { // Define the schema for structured output
        type: "OBJECT",
        properties: {
          "harmonyScore": { "type": "INTEGER" },
          "classicalScheme": { "type": "STRING" },
          "rationale": { "type": "STRING" },
          "accentColors": {
            "type": "ARRAY",
            "items": { "type": "STRING" }
          },
          "accentTip": { "type": "STRING" },
          "warmCoolBalance": { "type": "INTEGER" }
        },
        "required": ["harmonyScore", "classicalScheme", "rationale", "accentColors", "accentTip", "warmCoolBalance"]
      }
    }
  };

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const result = response.data;
    if (result.candidates && result.candidates.length > 0 &&
        result.candidates[0].content && result.candidates[0].content.parts &&
        result.candidates[0].content.parts.length > 0) {
      const jsonString = result.candidates[0].content.parts[0].text;
      const parsedJson = JSON.parse(jsonString);
      return parsedJson;
    } else {
      throw new Error("Gemini API response structure is unexpected or content is missing.");
    }

  } catch (error) {
    console.error("Error in Gemini API service:", error.response?.data || error.message);
    throw new Error(`Gemini API analysis failed: ${error.response?.data?.error?.message || error.message}`);
  }
}

module.exports = {
  analyzeOutfitColors,
};
