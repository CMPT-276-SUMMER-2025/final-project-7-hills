/*********************************************************
 *  FitPalette – HOME PAGE INTERACTIONS
 *********************************************************/

const dropzones = document.getElementById("dropzones");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");

/* ---------- mode toggle ---------- */
let currentMode = "multiple";
document.querySelectorAll(".mode-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".mode-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    currentMode = btn.dataset.mode;
    updateLayout();
  })
);

/* ---------- initial wiring for every zone ---------- */
dropzones.querySelectorAll(".dropzone").forEach((dz) => wireZone(dz));

function wireZone(dz) {
  const input = dz.querySelector(".file-input");
  const uploadBtn = dz.querySelector(".upload-btn");
  const removeBtn = dz.querySelector(".dz-remove");

  uploadBtn.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    if (input.files.length) loadFile(dz, input.files[0]);
  });
  removeBtn.addEventListener("click", () => clearZone(dz));
}

/* ---------- drag-and-drop ---------- */
["dragenter", "dragover"].forEach((evt) =>
  dropzones.addEventListener(evt, (e) => {
    e.preventDefault();
    e.target.closest(".dropzone")?.classList.add("drag-over");
  })
);
["dragleave", "drop"].forEach((evt) =>
  dropzones.addEventListener(evt, (e) =>
    e.target.closest(".dropzone")?.classList.remove("drag-over")
  )
);
dropzones.addEventListener("drop", (e) => {
  e.preventDefault();
  const dz = e.target.closest(".dropzone");
  if (dz && e.dataTransfer.files.length) {
    loadFile(dz, e.dataTransfer.files[0]);
    dz.querySelector(".file-input").value = "";
  }
});

/* ---------- FileReader with progress ---------- */
function loadFile(dz, file) {
  const loader = dz.querySelector(".loader");
  const progressB = dz.querySelector(".progress");

  loader.style.opacity = 1;
  progressB.style.width = "0%";

  const reader = new FileReader();
  reader.onprogress = (ev) => {
    if (ev.lengthComputable) {
      progressB.style.width = (ev.loaded / ev.total) * 100 + "%";
    }
  };
  reader.onload = (ev) => {
    loader.style.opacity = 0;
    dz.style.backgroundImage = `url(${ev.target.result})`;
    dz.style.backgroundSize = "cover";
    dz.style.backgroundPosition = "center";
    dz.querySelector(".dz-inner").style.opacity = 0;
    dz.classList.add("has-image");
    dz.querySelector(".dz-remove").style.display = "inline-flex";
    validate();
  };
  reader.readAsDataURL(file);
}

/* ---------- clear one zone ---------- */
function clearZone(dz) {
  dz.style.backgroundImage = "";
  dz.querySelector(".dz-inner").style.opacity = 1;
  dz.classList.remove("has-image");
  dz.querySelector(".dz-remove").style.display = "none";
  dz.querySelector(".progress").style.width = "0%";
  dz.querySelector(".file-input").value = "";
  validate();
}

/* ---------- Reset All ---------- */
resetBtn.addEventListener("click", () => {
  dropzones.querySelectorAll(".dropzone.has-image").forEach(clearZone);
});

/* ---------- enable Next if ≥1 zone filled ---------- */
function validate() {
  const ok = dropzones.querySelector(".has-image") !== null;
  nextBtn.disabled = !ok;
  nextBtn.classList.toggle("ready", ok);
}

/* ---------- grid layout switch ---------- */
function updateLayout() {
  const single = currentMode === "single";
  dropzones.classList.toggle("single-mode", single);
  dropzones.classList.toggle("multiple-mode", !single);
  dropzones
    .querySelectorAll(".dropzone.single")
    .forEach((dz) => (dz.style.display = single ? "flex" : "none"));
  dropzones
    .querySelectorAll(".dropzone:not(.single)")
    .forEach((dz) => (dz.style.display = single ? "none" : "flex"));
  validate();
}
updateLayout();

/* ---------- Next button ---------- */
nextBtn.addEventListener("click", async () => {
  if (nextBtn.disabled) return;

  if (currentMode === "single") {
    const dz = document.querySelector(".dropzone.single.has-image");
    if (!dz) return;

    const label = dz.dataset.label || "Outfit";
    const base64Image = dz.style.backgroundImage.slice(5, -2); // strip url("...")

    const byteString = atob(base64Image.split(",")[1]);
    const mimeString = base64Image.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });

    const formData = new FormData();
    formData.append("image", blob, `${label}.png`);

    try {
      const response = await fetch("http://localhost:4000/api/process-outfit", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      sessionStorage.setItem("fitpaletteResults", JSON.stringify(result));
      sessionStorage.setItem("fitpaletteImage", base64Image); // optional
      window.location.href = "results.html";
    } catch (err) {
      console.error("API upload failed:", err);
      alert("Image analysis failed. Please try again.");
    }

  } else {
    // MULTIPLE MODE
    const dropzonesArr = [...document.querySelectorAll(".dropzone:not(.single)")];
    const items = [];

    for (const dz of dropzonesArr) {
      if (!dz.classList.contains("has-image")) continue;

      const label = dz.dataset.label;
      const base64Image = dz.style.backgroundImage.slice(5, -2); // strip url("...")

      if (base64Image.startsWith("data:")) {
        items.push({
          label,
          image: base64Image.split(",")[1], // raw base64 only
        });
      }
    }

    if (items.length === 0) return alert("Please upload at least one item.");

    try {
      const response = await fetch("http://localhost:4000/api/process-outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const result = await response.json();
      sessionStorage.setItem("fitpaletteResults", JSON.stringify(result));
      window.location.href = "results.html";
    } catch (err) {
      console.error("API upload failed:", err);
      alert("Image analysis failed. Please try again.");
    }
  }
});
