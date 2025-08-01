const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

/**
 * Analyze outfit colors using Gemini to return harmony data.
 * @param {string[]} dominantColors - Array of hex colors
 * @returns {Promise<Object>} Parsed structured analysis
 */
async function analyzeOutfitColors(dominantColors) {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured. Please check your .env file.");
  }

  if (!dominantColors || dominantColors.length === 0) {
    throw new Error("No dominant colors provided for Gemini analysis.");
  }

  // ✅ Prompt using markdown code block for reliable JSON
  const prompt = `
You are a fashion color consultant AI. Analyze the color harmony of the following outfit colors using classical color theory:

Colors: ${dominantColors.join(", ")}

Respond ONLY with valid JSON inside a markdown \`\`\`json block:

\`\`\`json
{
  "harmonyScore": integer (0–100),
  "classicalScheme": string (e.g., "Analogous", "Triadic", etc.),
  "rationale": string (1–2 sentence explanation),
  "accentColors": array of 1–3 hex codes (only if harmonyScore < 80, else empty array),
  "accentTip": string (tip only if accentColors exist, else empty string),
  "warmCoolBalance": integer (0–100, where 0 = cool, 50 = balanced, 100 = warm)
}
\`\`\`

ONLY include the JSON. Do NOT explain anything else.
  `;

  const payload = {
    contents: [{
      parts: [{ text: prompt }]
    }]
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

    if (
      result.candidates &&
      result.candidates.length > 0 &&
      result.candidates[0].content &&
      result.candidates[0].content.parts &&
      result.candidates[0].content.parts.length > 0
    ) {
      const raw = result.candidates[0].content.parts[0].text.trim();

      // ✅ Remove ```json ... ``` block and parse
      const cleanJson = raw.replace(/^```json/, "").replace(/```$/, "").trim();
      console.log("Gemini raw output:", raw); // <-- Log Gemini's output
      const parsedJson = JSON.parse(cleanJson);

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
