const axios = require("axios");
// ADDED: Load environment variables for this service file
require("dotenv").config({ path: "../../.env" });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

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

  // MODIFIED PROMPT: Now directly asks for JSON, without markdown block
  const prompt = `Analyze the color harmony of an outfit with the following dominant colors (in hex codes): ${dominantColors.join(", ")}.
  Provide the following information in a JSON format:
  {
    "harmonyScore": [integer 0-100, where 100 is perfect harmony. Score realistically: 70-85 for decent, 90+ for excellent, below 60 for poor. Consider balance, contrast, visual appeal, and standard color theory principles like analogous, complementary, monochromatic, etc. Avoid overly high scores for simple combinations.],
    "classicalScheme": "[name of the closest classical color scheme, e.g., 'Monochromatic', 'Analogous', 'Complementary', 'Triadic', 'Split Complementary', 'Tetradic', 'Neutral', 'Achromatic', 'No Clear Scheme']",
    "rationale": "[brief, clear explanation of why the colors work or don't work together, referencing the classical scheme or general color theory principles. Explain how the colors interact and contribute to the overall look.]",
    "accentColors": [array of 1-3 suggested hex codes for accent colors. If harmonyScore is 100, return an empty array. Otherwise, suggest colors that would genuinely enhance the outfit's balance or add a pop of interest, even if the harmony is already good.],
    "accentTip": "[a brief, actionable tip (1-2 sentences) on how to incorporate the suggested accent colors into the outfit. Be highly specific about types of accessories, footwear, or small garment additions (e.g., 'A deep emerald green clutch would add sophistication,' or 'Consider a vibrant coral necklace to brighten the neckline.'). If accentColors is empty, return an empty string.]",
    "warmCoolBalance": [integer percentage 0-100, where 0 is purely cool, 50 is balanced, and 100 is purely warm]
  }
  Focus on practical, realistic fashion advice and color theory. Ensure the suggestions are creative and make sense for human application.`;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }],
    // ADDED: generationConfig to enforce direct JSON output
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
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

    // MODIFIED: No need to strip markdown block anymore, as responseMimeType ensures direct JSON
    if (
      result.candidates &&
      result.candidates.length > 0 &&
      result.candidates[0].content &&
      result.candidates[0].content.parts &&
      result.candidates[0].content.parts.length > 0
    ) {
      const parsedJson = JSON.parse(result.candidates[0].content.parts[0].text); // Direct JSON parsing
      // REMOVED: console.log("Gemini raw output:", raw);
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
