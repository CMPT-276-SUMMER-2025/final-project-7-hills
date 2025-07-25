document.addEventListener("DOMContentLoaded", () => {
  const result = JSON.parse(sessionStorage.getItem("fitpaletteResults"));
  if (!result) {
    alert("No result data found.");
    return;
  }

  // 1. Fill uploadedItems with placeholder visuals
  const uploadedItemsEl = document.getElementById("uploadedItems");
  result.dominantColors.forEach((hex, index) => {
    const itemEl = document.createElement("div");
    itemEl.className = "item";
    itemEl.style.background = hex;
    itemEl.setAttribute("data-label", `Item ${index + 1}`);
    uploadedItemsEl.appendChild(itemEl);
  });

  // 2. Show color palette
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");

  result.dominantColors.forEach((hex, index) => {
    const swatch = document.createElement("div");
    swatch.className = "swatch";
    swatch.style.backgroundColor = hex;
    swatchesEl.appendChild(swatch);

    const label = document.createElement("div");
    label.innerHTML = `<span style="color:${hex}">⬤</span> ${hex} <small>Color ${index + 1}</small>`;
    labelsEl.appendChild(label);
  });

  // 3. Harmony Score
  const score = Math.floor(Math.random() * 21) + 70; // Generate a fake 70–90 score
  document.getElementById("scoreValue").textContent = score;
  document.getElementById("dialFill").style.setProperty("--score", score);
  document.documentElement.style.setProperty("--score", score);

  // 4. Scheme Label
  document.getElementById("schemeName").textContent = result.label || "Unknown Label";

  // 5. Rationale: Show safeSearch data
  const rationale = `SafeSearch – Adult: ${result.safeSearch.adult}, Racy: ${result.safeSearch.racy}`;
  document.getElementById("rationale").textContent = rationale;

  // 6. Warm/Cool Balance (random filler logic for now)
  const warmPercentage = Math.floor(Math.random() * 41) + 40; // 40–80%
  document.getElementById("warmFill").style.width = `${warmPercentage}%`;
  document.getElementById("temperatureTip").textContent = 
    `${warmPercentage}% warm – ${warmPercentage > 60 ? "Add a cool accent for balance" : "Well-balanced temperature"}`;

  // 7. Optional suggestions
  if (score < 80) {
    document.getElementById("suggestionsSection").style.display = "block";
    document.getElementById("accentSwatches").innerHTML = `
      <div class="swatch" style="background-color:#FFD700" title="Gold belt"></div>
      <div class="swatch" style="background-color:#9370DB" title="Lavender scarf"></div>
    `;
    document.getElementById("suggestionText").innerHTML = `
      Try adding a <strong>gold belt (#FFD700)</strong> or <strong>lavender scarf (#9370DB)</strong>.
    `;
  } else {
    document.getElementById("suggestionsSection").style.display = "none";
  }
});
