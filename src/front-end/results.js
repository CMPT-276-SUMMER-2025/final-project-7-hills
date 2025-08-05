document.addEventListener("DOMContentLoaded", async () => {
  const resultString = sessionStorage.getItem("fitpaletteResults");
  const result = JSON.parse(resultString);

  // Check if result exists and has the expected top-level structure
  // The backend now returns { message, originalImageMimeType, processedImagePreview, vision, gemini }
  if (!result || !result.vision || !result.gemini) {
    console.error("No complete analysis data found in sessionStorage:", result);
    alert("No complete analysis data found. Please try uploading an image again.");
    return;
  }

  // Extract data from the new structure
  // dominantColors now comes from result.vision
  const dominantColors = result.vision.dominantColors || [];
  // geminiAnalysis now comes directly from result.gemini
  const geminiAnalysis = result.gemini;

  // --- Show uploaded items (dominant colors from Vision) ---
  const uploadedItemsEl = document.getElementById("uploadedItems");
  if (uploadedItemsEl) {
    uploadedItemsEl.innerHTML = ''; // Clear existing content
    dominantColors.forEach((hex, index) => {
      const itemEl = document.createElement("div");
      itemEl.className = "item";
      itemEl.style.background = hex;
      itemEl.setAttribute("data-label", `Color ${index + 1}`); // Changed label for clarity
      uploadedItemsEl.appendChild(itemEl);
    });
  }

  // --- Show color palette ---
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");
  if (swatchesEl && labelsEl) {
    swatchesEl.innerHTML = ''; // Clear existing content
    labelsEl.innerHTML = ''; // Clear existing content
    dominantColors.forEach((hex, index) => {
      const swatch = document.createElement("div");
      swatch.className = "swatch";
      swatch.style.backgroundColor = hex;
      swatchesEl.appendChild(swatch);

      const label = document.createElement("div");
      label.innerHTML = `<span style="color:${hex}">⬤</span> ${hex} <small>Color ${index + 1}</small>`;
      labelsEl.appendChild(label);
    });
  }

  // --- Display Gemini Analysis (Directly from result object) ---
  // No need for a new fetch call here!
  if (geminiAnalysis) {
    // Score + Scheme + Rationale
    const scoreValueEl = document.getElementById("scoreValue");
    const dialFillEl = document.getElementById("dialFill");
    const schemeNameEl = document.getElementById("schemeName");
    const rationaleEl = document.getElementById("rationale");

    if (scoreValueEl) scoreValueEl.textContent = geminiAnalysis.harmonyScore;
    if (dialFillEl) dialFillEl.style.setProperty("--score", geminiAnalysis.harmonyScore);
    if (schemeNameEl) schemeNameEl.textContent = geminiAnalysis.classicalScheme + " Scheme";
    if (rationaleEl) rationaleEl.textContent = geminiAnalysis.rationale;

    // Warm/Cool Balance
    const warmFillEl = document.getElementById("warmFill");
    const temperatureTipEl = document.getElementById("temperatureTip");

    if (warmFillEl) warmFillEl.style.width = `${geminiAnalysis.warmCoolBalance}%`;
    if (temperatureTipEl) temperatureTip.textContent =
      `${geminiAnalysis.warmCoolBalance}% warm – ${
        geminiAnalysis.warmCoolBalance > 60
          ? "Add a cool accent for balance"
          : "Well-balanced temperature"
      }`;

    // Handle Suggestions (REAL or FALLBACK)
    const suggestionsEl = document.getElementById("suggestionsSection");
    const accentSwatchesEl = document.getElementById("accentSwatches");
    const suggestionTextEl = document.getElementById("suggestionText");

    if (suggestionsEl) suggestionsEl.style.display = "block";

    if (geminiAnalysis.accentColors && geminiAnalysis.accentColors.length > 0 && geminiAnalysis.accentTip) {
      // Real Gemini Suggestions
      if (accentSwatchesEl) {
        accentSwatchesEl.innerHTML = geminiAnalysis.accentColors
          .map(color => `<div class="swatch" style="background-color:${color}" title="${color}"></div>`)
          .join("");
      }
      if (suggestionTextEl) suggestionTextEl.textContent = geminiAnalysis.accentTip;
    } else {
      // Fallback (only if no real suggestions from Gemini)
      if (accentSwatchesEl) {
        accentSwatchesEl.innerHTML = `
          <div class="swatch" style="background-color:#FFD700" title="Gold belt"></div>
          <div class="swatch" style="background-color:#9370DB" title="Lavender scarf"></div>
        `;
      }
      if (suggestionTextEl) suggestionTextEl.textContent =
        "Try adding a gold belt or lavender scarf for contrast!";
    }
  } else {
    console.warn("Gemini analysis data not found in result object.");
    // Optionally hide Gemini section or show a message if geminiAnalysis is missing
  }
});
