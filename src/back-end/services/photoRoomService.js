const axios = require("axios");
const FormData = require("form-data"); // For building multipart/form-data requests
require("dotenv").config({ path: "../../.env" }); // Load environment variables from .env

// Get the PhotoRoom API key from environment variables
const PHOTOROOM_API_KEY = process.env.PHOTOROOM_API_KEY;
const PHOTOROOM_API_URL = "https://sdk.photoroom.com/v1/segment"; // PhotoRoom API endpoint for segmentation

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
  // Append the image data. PhotoRoom expects the file as 'image_file'
  formData.append("image_file", imageDataBuffer, {
    filename: "image.png", // PhotoRoom prefers .png for transparency
    contentType: mimeType,
  });

  try {
    const response = await axios.post(
      PHOTOROOM_API_URL,
      formData, // Send the FormData object
      {
        headers: {
          ...formData.getHeaders(), // Important: include FormData headers for correct multipart/form-data
          "X-Api-Key": PHOTOROOM_API_KEY, // Your API key for authentication
        },
        responseType: "arraybuffer", // Crucial: tell axios to expect binary data for the image
      }
    );

    const contentType = response.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
        // This means an error occurred and the API returned JSON with error details
        const errorData = JSON.parse(response.data.toString());
        throw new Error(`PhotoRoom API Error: ${errorData.detail || JSON.stringify(errorData)}`);
    }

    // If no JSON error, it's the image buffer
    return response.data; // This is the Buffer of the background-removed image (PNG)

  } catch (error) {
    console.error("Error in PhotoRoom background removal service:", error.response?.data?.toString() || error.message);
    throw new Error(`PhotoRoom background removal failed: ${error.response?.data?.toString() || error.message}`);
  }
}

module.exports = {
  removeBackground,
};
