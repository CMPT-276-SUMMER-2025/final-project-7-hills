const vision = require('@google-cloud/vision');

const client = new vision.ImageAnnotatorClient();

/**
 * Analyzes an image using Google Cloud Vision API to extract dominant colors, labels, and safe search attributes.
 * It now returns only the top 4 overall dominant colors, excluding white/near-white colors unless the outfit itself is white.
 * @param {Buffer} imageBuffer - The binary image data (Buffer) to analyze.
 * @returns {Promise<Object>} An object containing dominantColors (top 4 hex codes, filtered), labels (descriptions), and safeSearch results.
 * @throws {Error} If the Vision API call fails.
 */
async function analyzeImage(imageBuffer) {
  try {
    const base64Image = imageBuffer.toString('base64');

    const features = [
      { type: 'IMAGE_PROPERTIES' },
      { type: 'LABEL_DETECTION' },
      { type: 'SAFE_SEARCH_DETECTION' }
    ];

    const request = {
      image: {
        content: base64Image,
      },
      features: features,
    };

    const [result] = await client.annotateImage(request);

    // Function to check if a color is white or near-white
    const isWhiteOrNearWhite = (r, g, b) => {
      // Define a threshold for "whiteness" (e.g., all RGB components > 240 out of 255)
      const threshold = 240;
      return r > threshold && g > threshold && b > threshold;
    };

    // First, extract all dominant colors
    const allDominantColors = result.imagePropertiesAnnotation?.dominantColors?.colors || [];

    // Then, filter out white/near-white colors
    const filteredDominantColors = allDominantColors.filter(color => {
      const rgb = color.color;
      return !isWhiteOrNearWhite(rgb.red || 0, rgb.green || 0, rgb.blue || 0);
    });

    let finalDominantColors;

    // If filtering resulted in no colors, it means the outfit itself might be white.
    // In this case, use the original (unfiltered) colors, but still take only the top 4.
    if (filteredDominantColors.length === 0 && allDominantColors.length > 0) {
      finalDominantColors = allDominantColors.slice(0, 4);
    } else {
      // Otherwise, use the filtered colors, taking only the top 4.
      finalDominantColors = filteredDominantColors.slice(0, 4);
    }

    // Convert RGB colors to hex codes
    const hexDominantColors = finalDominantColors.map(color => {
      const rgb = color.color;
      return `#${((1 << 24) + (rgb.red << 16) + (rgb.green << 8) + rgb.blue).toString(16).slice(1).toUpperCase()}`;
    });

    const labels = result.labelAnnotations || [];

    const safeSearch = result.safeSearchAnnotation || {
      adult: "UNKNOWN",
      medical: "UNKNOWN",
      racy: "UNKNOWN",
      violence: "UNKNOWN"
    };

    return {
      dominantColors: hexDominantColors, // Return the final, filtered/selected colors
      labels,
      safeSearch
    };

  } catch (error) {
    console.error("Error in Google Cloud Vision API service:", error);
    throw new Error(`Google Cloud Vision API analysis failed: ${error.message}`);
  }
}

module.exports = {
  analyzeImage,
};
