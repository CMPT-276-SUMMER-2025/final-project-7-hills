const axios = require("axios");
const FormData = require("form-data");
require("dotenv").config({ path: "../../.env" }); // Ensure dotenv is configured here

const PHOTOROOM_API_KEY = process.env.PHOTOROOM_API_KEY;
const PHOTOROOM_API_URL = "https://sdk.photoroom.com/v1/segment";

/**
 * Removes the background from an image using the PhotoRoom API.
 * @param {Buffer} imageDataBuffer - The binary image data (Buffer) of the image to process.
 * @param {string} mimeType - The MIME type of the image (e.g., 'image/jpeg', 'image/png').
 * @returns {Promise<Buffer>} A promise that resolves with the Buffer of the background-removed image (PNG format).
 * @throws {Error} If the API call fails or returns an error.
 */
async function removeBackground(imageDataBuffer, mimeType) {
  if (!PHOTOROOM_API_KEY) {
    throw new Error("PhotoRoom API key is not configured. Please check your .env file.");
  }

  const formData = new FormData();
  formData.append("image_file", imageDataBuffer, {
    filename: "image.png",
    contentType: mimeType,
  });

  try {
    const response = await axios.post(
      PHOTOROOM_API_URL,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          "X-Api-Key": PHOTOROOM_API_KEY,
        },
        responseType: "arraybuffer",
      }
    );

    const contentType = response.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
        const errorData = JSON.parse(response.data.toString());
        // --- DEBUG LOG: PhotoRoom API returned JSON error (full details) ---
        console.error("PhotoRoom Service: PhotoRoom API returned JSON error:", JSON.stringify(errorData, null, 2));
        // --- END DEBUG LOG ---
        throw new Error(`PhotoRoom API Error: ${errorData.detail || JSON.stringify(errorData)}`);
    }

    return response.data;

  } catch (error) {
    console.error("PhotoRoom Service: Caught error during background removal:", error.message);
    if (error.response) {
      console.error("PhotoRoom Service: Error Response Status:", error.response.status);
      console.error("PhotoRoom Service: Error Response Data (if available):", error.response.data ? error.response.data.toString() : "N/A");
      console.error("PhotoRoom Service: Error Response Headers:", error.response.headers);
    } else if (error.request) {
      console.error("PhotoRoom Service: No response received from PhotoRoom API (network error?).");
    } else {
      console.error("PhotoRoom Service: Error setting up request:", error.message);
    }
    throw new Error(`PhotoRoom background removal failed: ${error.message}`);
  }
}

module.exports = {
  removeBackground,
};
