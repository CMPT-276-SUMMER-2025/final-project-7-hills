document.addEventListener("DOMContentLoaded", async () => {
  const resultString = sessionStorage.getItem("fitpaletteResults");
  const result = JSON.parse(resultString);

  // Check if result exists and has the expected top-level structure

  if (!result || !result.vision || !result.gemini) {
    console.error("No complete analysis data found in sessionStorage:", result);
    alert("No complete analysis data found. Please try uploading an image again.");
    return;
  }

  // Extract data from the new, nested structure
  const dominantColors = result.vision.dominantColors || [];
  const labels = result.vision.labels || [];
  const geminiAnalysis = result.gemini; // Access geminiAnalysis directly from the result object

  // Determine if it's item-by-item (if labels array matches dominantColors length)
  // This logic seems intended for a separate item feature, keeping it as is.
  const isItemByItem = Array.isArray(labels) && labels.length === dominantColors.length;

  // Show uploaded items (dominant colors)
  const uploadedItemsEl = document.getElementById("uploadedItems");
  if (uploadedItemsEl) { // Added null check
    uploadedItemsEl.innerHTML = ''; // Clear existing content
    dominantColors.forEach((hex, index) => {
      const itemEl = document.createElement("div");
      itemEl.className = "item";
      itemEl.style.background = hex;

      const labelText = isItemByItem ? labels[index] : `Color ${index + 1}`;
      itemEl.setAttribute("data-label", labelText);
      uploadedItemsEl.appendChild(itemEl);
    });
  }


  // Show color swatches + labels
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");

  if (swatchesEl && labelsEl) { // Added null checks
    swatchesEl.innerHTML = ''; // Clear existing content
    labelsEl.innerHTML = ''; // Clear existing content

    dominantColors.forEach((hex, index) => {
      const swatch = document.createElement("div");
      swatch.className = "swatch";
      swatch.style.backgroundColor = hex;
      swatchesEl.appendChild(swatch);

      const labelText = isItemByItem
        ? `${labels[index]}`
        : `Color ${index + 1}`;
      const label = document.createElement("div");
      label.innerHTML = `<span style="color:${hex}">⬤</span> ${hex} <small>${labelText}</small>`;
      labelsEl.appendChild(label);
    });
  }

  // --- Display Gemini Analysis (Directly from result object) ---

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
    if (temperatureTipEl) temperatureTipEl.textContent =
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
    // This case should ideally not happen if result.gemini is checked at the start
    console.warn("Gemini analysis data not found in result object.");
    // You might want to hide the Gemini section or display a "No analysis available" message
    const suggestionsEl = document.getElementById("suggestionsSection");
    if (suggestionsEl) suggestionsEl.style.display = "none";
  }
});
