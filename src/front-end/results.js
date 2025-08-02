// ==================== FitPalette – results.js ====================
// Mock data (swap with real data once your backend/localStorage is wired)
const mockData = {
  items: [
    { label: "Headwear", color: "#B22222", image: "../../assets/cap.png" },
    { label: "Tops", color: "#1E90FF", image: "../../assets/tshirt.png" },
    { label: "Bottoms", color: "#2E8B57", image: "../../assets/pants.png" },
    { label: "Footwear", color: "#F4A460", image: "../../assets/shoe.png" },
  ],
  analysis: {
    score: 75,
    scheme: "Triadic",
    rationale: "Colors are evenly spaced but could use more contrast.",
    warmPercentage: 72,
    suggestions: [
      { color: "#FFD700", name: "Gold belt" },
      { color: "#9370DB", name: "Lavender scarf" },
    ],
  },
};

document.addEventListener("DOMContentLoaded", () => {
  /* ─── 1. Display outfit items ─────────────────────────────── */
  const uploadedItemsEl = document.getElementById("uploadedItems");
  mockData.items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "item";
    div.style.backgroundImage = `url(${item.image})`;
    div.setAttribute("data-label", item.label);
    uploadedItemsEl.appendChild(div);
  });

  /* ─── 2. Colour palette with copy buttons ─────────────────── */
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");

  mockData.items.forEach((item) => {
    /* round swatch */
    const swatch = document.createElement("div");
    swatch.className = "swatch";
    swatch.style.backgroundColor = item.color;
    swatchesEl.appendChild(swatch);

    /* hex row */
    const row = document.createElement("div");
    row.className = "hex-row";
    row.innerHTML = `
      <span style="color:${item.color}">⬤</span>
      <span class="hex-code">${item.color}</span>
      <button class="copy-btn" data-hex="${item.color}" aria-label="Copy ${item.color}">
      <img src="../../assets/copy.png" alt="Copy" />
      </button>`;
    labelsEl.appendChild(row);
  });

  /* copy-to-clipboard behaviour */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hex = btn.dataset.hex;
      navigator.clipboard.writeText(hex).then(() => {
        btn.textContent = "✓";
        setTimeout(() => (btn.textContent = "📋"), 1200);
      });
    });
  });

  /* ─── 3. Harmony score dial ───────────────────────────────── */
  const score = mockData.analysis.score;
  document.getElementById("scoreValue").textContent = score;

  // fill dial with conic gradient
  document.getElementById(
    "dialFill"
  ).style.background = `conic-gradient(var(--brand-green) 0% ${score}%, #EEE ${score}% 100%)`;

  document.getElementById("schemeName").textContent = mockData.analysis.scheme;
  document.getElementById("rationale").textContent =
    mockData.analysis.rationale;

  /* ─── 4. Warm–cool meter ─────────────────────────────────── */
  const warmPct = mockData.analysis.warmPercentage;
  document.getElementById("warmFill").style.width = `${100 - warmPct}%`;
  document.getElementById("temperatureTip").textContent = `${warmPct}% warm – ${
    warmPct > 60 ? "Add a cool accent for balance" : "Well-balanced temperature"
  }`;

  /* ─── 5. AI suggestions (if score < 80) ───────────────────── */
  if (score < 80) {
    document.getElementById("suggestionsSection").style.display = "block";

    // little colour swatches
    document.getElementById("accentSwatches").innerHTML =
      mockData.analysis.suggestions
        .map(
          (s) =>
            `<div class="swatch" style="background-color:${s.color}" title="${s.name}"></div>`
        )
        .join("");

    // descriptive sentence
    const names = mockData.analysis.suggestions.map((s) => s.name).join(" or ");
    document.getElementById(
      "suggestionText"
    ).textContent = `Try adding a ${names}.`;
  }
});

/* expose score as a CSS variable if you want to use it elsewhere */
document.documentElement.style.setProperty("--score", mockData.analysis.score);
