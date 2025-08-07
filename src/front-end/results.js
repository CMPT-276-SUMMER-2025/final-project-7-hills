/* ---------- FitPalette results.js (functional + visual polish) ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const resultString = sessionStorage.getItem("fitpaletteResults");
  const result       = JSON.parse(resultString || "null");

  if (!result || !result.vision || !result.gemini) {
    console.error("No complete analysis data found in sessionStorage:", result);
    alert("No complete analysis data found. Please try uploading an image again.");
    return;
  }

  /* ─────────────────────────────────────────────────────────────
     1.  DATA EXTRACTION
  ───────────────────────────────────────────────────────────── */
  const dominantColors = result.vision.dominantColors || [];
  const labels         = result.vision.labels         || [];
  const gem            = result.gemini;
  const itemByItem     = labels.length === dominantColors.length;

  /* ─────────────────────────────────────────────────────────────
     2.  OUTFIT ITEMS
  ───────────────────────────────────────────────────────────── */
  const itemsGrid = document.getElementById("uploadedItems");
  itemsGrid.innerHTML = "";

  dominantColors.forEach((hex, i) => {
    const div = document.createElement("div");
    div.className            = "item";
    div.style.background     = hex;            // colour placeholder
    div.style.backgroundSize = "50% auto";     // match smaller icon style
    div.setAttribute(
      "data-label",
      itemByItem && labels[i] ? labels[i] : `Color ${i + 1}`
    );
    itemsGrid.appendChild(div);
  });

  /* ─────────────────────────────────────────────────────────────
     3.  PALETTE  + COPY-BUTTONS
  ───────────────────────────────────────────────────────────── */
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl   = document.getElementById("colorLabels");
  swatchesEl.innerHTML = labelsEl.innerHTML = "";

  dominantColors.forEach((hex, i) => {
    /* round swatch */
    const sw = document.createElement("div");
    sw.className = "swatch";
    sw.style.backgroundColor = hex;
    swatchesEl.appendChild(sw);

    /* hex + copy button row */
    const row = document.createElement("div");
    row.className = "hex-row";
    row.innerHTML = `
      <span style="color:${hex}">⬤</span>
      <span class="hex-code">${hex}</span>
      <button class="copy-btn" data-hex="${hex}" aria-label="Copy ${hex}">
        <img src="/assets/copy.png" alt="Copy" />
      </button>
    `;
    labelsEl.appendChild(row);
  });

  /* clipboard interaction */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hex = btn.dataset.hex;
      navigator.clipboard.writeText(hex).then(() => {
        // quick visual confirmation
        btn.textContent = "✓";
        setTimeout(() => {
          btn.innerHTML = '<img src="/assets/copy.png" alt="Copy" />';
        }, 1200);
      });
    });
  });

  /* ─────────────────────────────────────────────────────────────
     4.  HARMONY SCORE  +  DIAL
  ───────────────────────────────────────────────────────────── */
  document.getElementById("scoreValue").textContent = gem.harmonyScore;
  const dialFill = document.getElementById("dialFill");
  dialFill.style.setProperty("--score", gem.harmonyScore); // feeds CSS conic-gradient

  document.getElementById("schemeName").textContent = `${gem.classicalScheme} Scheme`;
  document.getElementById("rationale").textContent  = gem.rationale;

  /* ─────────────────────────────────────────────────────────────
     5.  WARM–COOL  METER
  ───────────────────────────────────────────────────────────── */
  document.getElementById("warmFill").style.width = `${100 - gem.warmCoolBalance}%`;
  document.getElementById("temperatureTip").textContent =
    `${gem.warmCoolBalance}% warm – ${
      gem.warmCoolBalance > 60
        ? "Add a cool accent for balance"
        : "Well-balanced temperature"
    }`;

  /* ─────────────────────────────────────────────────────────────
     6.  AI SUGGESTIONS  (shown only if accent colours exist)
  ───────────────────────────────────────────────────────────── */
  if (gem.accentColors?.length) {
    document.getElementById("suggestionsSection").style.display = "block";

    /* colour swatches */
    document.getElementById("accentSwatches").innerHTML =
      gem.accentColors
        .map(
          (c) =>
            `<div class="swatch" style="background-color:${c}" title="${c}"></div>`
        )
        .join("");

    /* descriptive sentence */
    document.getElementById("suggestionText").textContent =
      gem.accentTip ||
      "Try adding one of the accent colours above for contrast!";
  }
});
