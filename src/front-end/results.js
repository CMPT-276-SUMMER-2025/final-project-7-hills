document.addEventListener("DOMContentLoaded", async () => {
  const result = JSON.parse(sessionStorage.getItem("fitpaletteResults"));
  if (!result || !result.dominantColors) {
    alert("No result data found.");
    return;
  }

  const dominantColors = result.dominantColors;
  const labels = result.labels || []; // will be undefined in full outfit mode
  const isItemByItem = Array.isArray(labels) && labels.length === dominantColors.length;

  // Show uploaded items
  const uploadedItemsEl = document.getElementById("uploadedItems");
  dominantColors.forEach((hex, index) => {
    const itemEl = document.createElement("div");
    itemEl.className = "item";
    itemEl.style.background = hex;

    const labelText = isItemByItem ? labels[index] : `Color ${index + 1}`;
    itemEl.setAttribute("data-label", labelText);
    uploadedItemsEl.appendChild(itemEl);
  });

  // Show color swatches + labels
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");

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

  // Fetch Gemini Analysis
  try {
    const res = await fetch("http://localhost:4000/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ colors: dominantColors })
    });

    const data = await res.json();
    const geminiAnalysis = data.analysis;

    // Score + Scheme + Rationale
    document.getElementById("scoreValue").textContent = geminiAnalysis.harmonyScore;
    document.getElementById("dialFill").style.setProperty("--score", geminiAnalysis.harmonyScore);
    document.getElementById("schemeName").textContent = geminiAnalysis.classicalScheme + " Scheme";
    document.getElementById("rationale").textContent = geminiAnalysis.rationale;

    // Warm/Cool Balance
    document.getElementById("warmFill").style.width = `${geminiAnalysis.warmCoolBalance}%`;
    document.getElementById("temperatureTip").textContent =
      `${geminiAnalysis.warmCoolBalance}% warm – ${
        geminiAnalysis.warmCoolBalance > 60
          ? "Add a cool accent for balance"
          : "Well-balanced temperature"
      }`;

    // Handle Suggestions (REAL or FALLBACK)
    const suggestionsEl = document.getElementById("suggestionsSection");
    suggestionsEl.style.display = "block";

    if (geminiAnalysis.accentColors.length > 0 && geminiAnalysis.accentTip) {
      // Real Gemini Suggestions
      document.getElementById("accentSwatches").innerHTML = geminiAnalysis.accentColors
        .map(color => `<div class="swatch" style="background-color:${color}" title="${color}"></div>`)
        .join("");
      document.getElementById("suggestionText").textContent = geminiAnalysis.accentTip;
    } else {
      // Fallback
      document.getElementById("accentSwatches").innerHTML = `
        <div class="swatch" style="background-color:#FFD700" title="Gold belt"></div>
        <div class="swatch" style="background-color:#9370DB" title="Lavender scarf"></div>
      `;
      document.getElementById("suggestionText").textContent =
        "Try adding a gold belt or lavender scarf for contrast!";
    }
  } catch (err) {
    console.error("Gemini fetch failed:", err);
    alert("Could not load Gemini analysis.");
  }
});
