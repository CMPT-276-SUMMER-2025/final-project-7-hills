/*********************************************************
 *  FitPalette – SPLASH‑PAGE INTERACTIONS  (script.js)
 *  -----------------------------------------------------
 *  Place this file in your project root and include it
 *  at the end of index.html, just before </body>:
 *
 *    <script src="script.js"></script>
 *
 *  Make sure to REMOVE any duplicate inline <script>
 *  block that was previously inside index.html.
 *********************************************************/

(() => {
  /* ---------- helpers ---------- */
  const $ = (sel) => document.querySelector(sel);

  const overlay = $(".fade-overlay");
  const chevrons = $(".chevron-stack");
  const infoBtn = $(".info-btn");
  const infoModal = $(".info-modal");
  const closeBtn = $(".close-modal");

  function gotoHome() {
    /* fade the grey overlay, then navigate */
    if (overlay) {
      overlay.style.transition = "opacity .45s ease";
      overlay.style.opacity = 1;
      setTimeout(() => (window.location.href = "home.html"), 450);
    } else {
      window.location.href = "home.html";
    }
  }

  /* ---------- click chevrons ---------- */
  chevrons?.addEventListener("click", gotoHome);

  /* ---------- scroll wheel (desktop) ---------- */
  window.addEventListener("wheel", (e) => {
    if (e.deltaY > 50) gotoHome();
  });

  /* ---------- swipe up (mobile) ---------- */
  let startY = null;
  window.addEventListener("touchstart", (e) => (startY = e.touches[0].clientY));
  window.addEventListener("touchmove", (e) => {
    if (startY === null) return;
    const dy = startY - e.touches[0].clientY;
    if (dy > 60) {
      gotoHome();
      startY = null;
    }
  });

  /* ---------- info‑modal logic ---------- */
  infoBtn?.addEventListener("click", () => infoModal.classList.add("open"));
  closeBtn?.addEventListener("click", () => infoModal.classList.remove("open"));
  infoModal?.addEventListener("click", (e) => {
    if (e.target === infoModal) infoModal.classList.remove("open"); // backdrop click
  });
})();
a
