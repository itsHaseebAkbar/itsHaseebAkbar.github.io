/* ==========================================================================
   MODULE: 32PX ARCHITECTURAL GRID // 3D FLIP-TILE ASSEMBLY ENGINE (JS)
   File: page-scroll.js (Root Module)
   Synchronized to --grid-size: 32px in index.html
   ========================================================================== */

(function initPageScrollTileEngine() {
  if (window.__pageScrollTileEngineLoaded) return;
  window.__pageScrollTileEngineLoaded = true;

  const TILE_SIZE = 32; // Matches --grid-size: 32px in index.html
  let tileItems = [];
  let isTransitioning = false;
  let lastPointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
  let activeSectionId = "section-hero";
  let lastScrollTime = 0;

  // Theme-matched Obsidian Glow Palettes (Purple, Cyan, Emerald, Amber)
  const GLOW_PALETTES = [
    {
      bg: "rgba(139, 92, 246, 0.28)",
      border: "rgba(167, 139, 250, 0.92)",
      shadow: "rgba(139, 92, 246, 0.62)"
    },
    {
      bg: "rgba(56, 189, 248, 0.26)",
      border: "rgba(56, 189, 248, 0.90)",
      shadow: "rgba(56, 189, 248, 0.58)"
    },
    {
      bg: "rgba(16, 185, 129, 0.24)",
      border: "rgba(52, 211, 153, 0.88)",
      shadow: "rgba(16, 185, 129, 0.54)"
    },
    {
      bg: "rgba(245, 158, 11, 0.22)",
      border: "rgba(251, 191, 36, 0.86)",
      shadow: "rgba(245, 158, 11, 0.50)"
    }
  ];

  // Ensure the fullscreen 32px overlay exists in the DOM
  function ensureOverlayDOM() {
    let overlay = document.getElementById("dimensional-jump-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "dimensional-jump-overlay";
      overlay.setAttribute("aria-hidden", "true");
      overlay.innerHTML = `
        <div class="jump-backdrop-veil"></div>
        <div id="jump-tile-matrix"></div>
      `;
      document.body.appendChild(overlay);
    }
    return {
      overlay,
      matrixEl: document.getElementById("jump-tile-matrix")
    };
  }

  const { overlay, matrixEl } = ensureOverlayDOM();

  /**
   * Aligns the 32px x 32px tile matrix to the exact center-top grid origin of body
   */
  function buildTileMatrix() {
    if (!matrixEl) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cols = Math.ceil(vw / TILE_SIZE) + 2;
    const rows = Math.ceil(vh / TILE_SIZE) + 1;

    // Align tile grid lines with body's `background-position: center top; background-size: 32px 32px`
    const centerRemainder = (vw / 2) % TILE_SIZE;
    const offsetX = centerRemainder === 0 ? 0 : centerRemainder - TILE_SIZE;

    matrixEl.style.left = `${offsetX}px`;
    matrixEl.style.width = `${cols * TILE_SIZE}px`;
    matrixEl.style.gridTemplateColumns = `repeat(${cols}, ${TILE_SIZE}px)`;
    matrixEl.style.gridAutoRows = `${TILE_SIZE}px`;

    const fragment = document.createDocumentFragment();
    tileItems = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const box = document.createElement("div");
        box.className = "jump-grid-box";

        const palette = GLOW_PALETTES[(r * 3 + c) % GLOW_PALETTES.length];
        box.style.setProperty("--tile-glow-bg", palette.bg);
        box.style.setProperty("--tile-glow-border", palette.border);
        box.style.setProperty("--tile-glow-shadow", palette.shadow);

        fragment.appendChild(box);
        tileItems.push({
          el: box,
          cx: offsetX + c * TILE_SIZE + TILE_SIZE * 0.5,
          cy: r * TILE_SIZE + TILE_SIZE * 0.5
        });
      }
    }

    matrixEl.innerHTML = "";
    matrixEl.appendChild(fragment);
  }

  /**
   * Computes radial wave stagger delays so every 32px box flips in sequence
   */
  function applyWaveDelays(originX, originY, maxSpreadMs = 240) {
    const maxDist = Math.hypot(window.innerWidth, window.innerHeight) || 1;
    for (let i = 0; i < tileItems.length; i++) {
      const item = tileItems[i];
      const dist = Math.hypot(item.cx - originX, item.cy - originY);
      const microJitter = (i * 19) % 26;
      const delay = Math.round((dist / maxDist) * maxSpreadMs + microJitter);
      item.el.style.setProperty("--tile-delay", `${delay}ms`);
    }
  }

  /**
   * Plays the 32px box glow + 3D flip assembly animation to construct/reveal a section
   */
  window.triggerTileSectionBuild = function (options = {}) {
    if (isTransitioning || !overlay) return;
    isTransitioning = true;

    const {
      targetEl = null,
      scrollToTarget = false,
      originX = lastPointer.x,
      originY = lastPointer.y,
      revealOnly = false
    } = options;

    overlay.style.setProperty("--origin-x", `${originX}px`);
    overlay.style.setProperty("--origin-y", `${originY}px`);

    overlay.classList.remove("is-revealing", "is-assembling", "is-active");
    void overlay.offsetWidth;

    const materializeTarget = () => {
      if (targetEl) {
        if (scrollToTarget) {
          const navOffset = 68;
          const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - navOffset);
          window.scrollTo({ top, behavior: "instant" });
        }
        targetEl.classList.remove("is-section-building");
        void targetEl.offsetWidth;
        targetEl.classList.add("is-section-building");
      }
    };

    if (revealOnly) {
      // Initial boot sequence: tiles are already covering screen and flip open to build the first section
      applyWaveDelays(originX, originY, 260);
      overlay.classList.add("is-active", "is-revealing");
      materializeTarget();

      setTimeout(() => {
        overlay.classList.remove("is-active", "is-revealing");
        if (targetEl) targetEl.classList.remove("is-section-building");
        isTransitioning = false;
      }, 720);
      return;
    }

    // Phase 1: 32px boxes glow and flip into place across the screen
    applyWaveDelays(originX, originY, 210);
    overlay.classList.add("is-active", "is-assembling");

    // Phase 2: Jump to target section and flip all 32px boxes open to assemble the section
    setTimeout(() => {
      materializeTarget();
      applyWaveDelays(window.innerWidth * 0.5, window.innerHeight * 0.5, 200);

      overlay.classList.remove("is-assembling");
      void overlay.offsetWidth;
      overlay.classList.add("is-revealing");
    }, 430);

    // Phase 3: Clean up overlay after final tile finishes flipping
    setTimeout(() => {
      overlay.classList.remove("is-active", "is-revealing");
      if (targetEl) targetEl.classList.remove("is-section-building");
      isTransitioning = false;
    }, 1060);
  };

  // Track pointer position for interactive click-origin waves
  window.addEventListener("pointerdown", (e) => {
    lastPointer = { x: e.clientX, y: e.clientY };
  });

  // 1. Intercept all navbar & internal anchor links (<a href="#section-...">)
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;

    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      activeSectionId = targetEl.id || activeSectionId;
      window.triggerTileSectionBuild({
        targetEl,
        scrollToTarget: true,
        originX: e.clientX,
        originY: e.clientY
      });
    }
  });

  // 2. Detect natural page scroll between sections and assemble each entering section with 32px flips
  function setupSectionScrollObserver() {
    const sectionIds = [
      "section-hero",
      "section-github",
      "section-about",
      "section-skills",
      "section-projects",
      "section-experience",
      "section-contact"
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!id || id === activeSectionId) return;

          const now = Date.now();
          activeSectionId = id;

          // Throttle rapid scroll triggers while still firing cleanly on section entry
          if (!isTransitioning && now - lastScrollTime > 1250) {
            lastScrollTime = now;
            const rect = entry.target.getBoundingClientRect();
            const originY = rect.top < 0 ? 40 : window.innerHeight - 60;

            window.triggerTileSectionBuild({
              targetEl: entry.target,
              scrollToTarget: false,
              originX: window.innerWidth * 0.5,
              originY
            });
          }
        });
      },
      { threshold: 0.22 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Build matrix immediately and trigger initial 32px tile-flip reveal for the Hero section
  buildTileMatrix();

  window.addEventListener("load", () => {
    setupSectionScrollObserver();
    const heroEl = document.getElementById("section-hero");
    window.triggerTileSectionBuild({
      targetEl: heroEl,
      scrollToTarget: false,
      originX: window.innerWidth * 0.5,
      originY: window.innerHeight * 0.42,
      revealOnly: true
    });
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildTileMatrix, 140);
  });
})();
