// Mock data for demonstration
const mockData = {
  items: [
    { label: "Headwear", color: "#B22222", image: "assets/hat.png" },
    { label: "Tops", color: "#1E90FF", image: "assets/polo.png" },
    { label: "Bottoms", color: "#2E8B57", image: "assets/jeans.png" },
    { label: "Footwear", color: "#F4A460", image: "assets/sneakers.png" }
  ],
  analysis: {
    score: 75,
    scheme: "Triadic",
    rationale: "Colors are evenly spaced but could use more contrast.",
    warmPercentage: 72,
    suggestions: [
      { color: "#FFD700", name: "Gold belt" },
      { color: "#9370DB", name: "Lavender scarf" }
    ]
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // 1. Display uploaded items
  const uploadedItemsEl = document.getElementById("uploadedItems");
  mockData.items.forEach(item => {
    const itemEl = document.createElement("div");
    itemEl.className = "item";
    itemEl.style.backgroundImage = `url(${item.image})`;
    itemEl.setAttribute("data-label", item.label);
    uploadedItemsEl.appendChild(itemEl);
  });

  // 2. Show color palette
  const swatchesEl = document.getElementById("colorSwatches");
  const labelsEl = document.getElementById("colorLabels");
  mockData.items.forEach(item => {
    // Color swatch
    const swatch = document.createElement("div");
    swatch.className = "swatch";
    swatch.style.backgroundColor = item.color;
    swatchesEl.appendChild(swatch);

    // Color label (HEX + name)
    const label = document.createElement("div");
    label.innerHTML = `<span style="color:${item.color}">⬤</span> ${item.color} <small>${item.label}</small>`;
    labelsEl.appendChild(label);
  });

  // 3. Update harmony score
  const score = mockData.analysis.score;
  document.getElementById("scoreValue").textContent = score;
  document.getElementById("dialFill").style.background = `conic-gradient(
    var(--brand-green) 0% ${score}%,
    #EEE ${score}% 100%
  )`;
  document.getElementById("schemeName").textContent = mockData.analysis.scheme;
  document.getElementById("rationale").textContent = mockData.analysis.rationale;

  // 4. Temperature meter
  const warmPercentage = mockData.analysis.warmPercentage;
  document.getElementById("warmFill").style.width = `${100 - warmPercentage}%`;
  document.getElementById("temperatureTip").textContent = 
    `${warmPercentage}% warm – ${warmPercentage > 60 ? "Add a cool accent for balance" : "Well-balanced temperature"}`;

  // 5. Show suggestions if score < 80
  if (score < 80) {
    document.getElementById("suggestionsSection").style.display = "block";
    const suggestions = mockData.analysis.suggestions.map(s => 
      `<div class="swatch" style="background-color:${s.color}" title="${s.name}"></div>`
    ).join("");
    document.getElementById("accentSwatches").innerHTML = suggestions;
  }
});

// In results.js
document.documentElement.style.setProperty('--score', mockData.analysis.score);
// Set the score variable (e.g., 75/100)
document.documentElement.style.setProperty('--score', 75); 
document.getElementById('dialFill').style.setProperty('--score', 75);


