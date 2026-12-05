/* ==========================================================================
   MODULE: 32PX ARCHITECTURAL GRID // 3D FLIP-TILE DECK ENGINE (JS)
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
  let activeIndex = 0;
  let sectionList = [];
  let prevBtn = null;
  let nextBtn = null;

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

  // Lock full-page scrolling so users only scroll inside the active section
  function enableDeckLock() {
    document.documentElement.classList.add("section-deck-locked");
    document.body.classList.add("section-deck-locked");
  }

  // Ensure the fullscreen 32px overlay & Left/Right Glass Buttons exist in the DOM
  function ensureDeckUI() {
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

    prevBtn = document.getElementById("deck-prev-section-btn");
    if (!prevBtn) {
      prevBtn = document.createElement("button");
      prevBtn.id = "deck-prev-section-btn";
      prevBtn.type = "button";
      prevBtn.className = "deck-glass-nav-btn prev";
      prevBtn.setAttribute("aria-label", "Previous Section");
      prevBtn.title = "Previous Section";
      prevBtn.innerHTML = `
        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      `;
      document.body.appendChild(prevBtn);
    }

    nextBtn = document.getElementById("deck-next-section-btn");
    if (!nextBtn) {
      nextBtn = document.createElement("button");
      nextBtn.id = "deck-next-section-btn";
      nextBtn.type = "button";
      nextBtn.className = "deck-glass-nav-btn next";
      nextBtn.setAttribute("aria-label", "Next Section");
      nextBtn.title = "Next Section";
      nextBtn.innerHTML = `
        <svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      `;
      document.body.appendChild(nextBtn);
    }

    return {
      overlay,
      matrixEl: document.getElementById("jump-tile-matrix")
    };
  }

  enableDeckLock();
  const { overlay, matrixEl } = ensureDeckUI();

  /**
   * Collects all loaded/populated sections inside <main>
   */
  function refreshAvailableSections() {
    const candidates = Array.from(document.querySelectorAll('main > div[id^="section-"]'));
    const populated = candidates.filter((el) => el.children.length > 0);
    sectionList = populated.length ? populated : candidates;

    if (!sectionList.length) return;
    activeIndex = Math.max(0, Math.min(activeIndex, sectionList.length - 1));

    sectionList.forEach((sec, idx) => {
      sec.classList.toggle("is-deck-active", idx === activeIndex);
    });

    updateGlassButtons();
  }

  function updateGlassButtons() {
    if (prevBtn) {
      prevBtn.disabled = activeIndex <= 0 || sectionList.length <= 1;
    }
    if (nextBtn) {
      nextBtn.disabled = activeIndex >= sectionList.length - 1 || sectionList.length <= 1;
    }
  }

  /**
   * Aligns the 32px x 32px tile matrix to the exact center-top grid origin of body
   */
  function buildTileMatrix() {
    if (!matrixEl) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cols = Math.ceil(vw / TILE_SIZE) + 2;
    const rows = Math.ceil(vh / TILE_SIZE) + 1;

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
   * Plays the 32px box glow + 3D flip assembly animation to switch & construct a section
   */
  window.triggerTileSectionBuild = function (options = {}) {
    if (isTransitioning || !overlay) return;
    refreshAvailableSections();

    const {
      targetEl = null,
      targetIndex = null,
      originX = lastPointer.x,
      originY = lastPointer.y,
      revealOnly = false
    } = options;

    let nextIdx = activeIndex;
    if (typeof targetIndex === "number") {
      nextIdx = targetIndex;
    } else if (targetEl) {
      const foundIdx = sectionList.indexOf(targetEl);
      if (foundIdx !== -1) nextIdx = foundIdx;
    }

    nextIdx = Math.max(0, Math.min(nextIdx, sectionList.length - 1));
    if (!revealOnly && nextIdx === activeIndex) return;

    isTransitioning = true;

    overlay.style.setProperty("--origin-x", `${originX}px`);
    overlay.style.setProperty("--origin-y", `${originY}px`);

    overlay.classList.remove("is-revealing", "is-assembling", "is-active");
    void overlay.offsetWidth;

    const activateSectionPanel = (idx) => {
      activeIndex = idx;
      sectionList.forEach((sec, i) => {
        const isCurrent = i === activeIndex;
        sec.classList.toggle("is-deck-active", isCurrent);
        if (isCurrent) {
          sec.scrollTop = 0;
          sec.classList.remove("is-section-building");
          void sec.offsetWidth;
          sec.classList.add("is-section-building");
        }
      });
      updateGlassButtons();
      window.dispatchEvent(new Event("resize"));
    };

    if (revealOnly) {
      activateSectionPanel(nextIdx);
      applyWaveDelays(originX, originY, 260);
      overlay.classList.add("is-active", "is-revealing");

      setTimeout(() => {
        overlay.classList.remove("is-active", "is-revealing");
        const activeSec = sectionList[activeIndex];
        if (activeSec) activeSec.classList.remove("is-section-building");
        isTransitioning = false;
      }, 720);
      return;
    }

    // Phase 1: 32px boxes glow and flip into place across the screen
    applyWaveDelays(originX, originY, 210);
    overlay.classList.add("is-active", "is-assembling");

    // Phase 2: Switch active section panel and flip all 32px boxes open to assemble it
    setTimeout(() => {
      activateSectionPanel(nextIdx);
      applyWaveDelays(window.innerWidth * 0.5, window.innerHeight * 0.5, 200);

      overlay.classList.remove("is-assembling");
      void overlay.offsetWidth;
      overlay.classList.add("is-revealing");
    }, 430);

    // Phase 3: Clean up overlay after final tile finishes flipping
    setTimeout(() => {
      overlay.classList.remove("is-active", "is-revealing");
      const activeSec = sectionList[activeIndex];
      if (activeSec) activeSec.classList.remove("is-section-building");
      isTransitioning = false;
    }, 1060);
  };

  // Left & Right Glass Button Click Handlers
  prevBtn.addEventListener("click", (e) => {
    if (activeIndex <= 0) return;
    window.triggerTileSectionBuild({
      targetIndex: activeIndex - 1,
      originX: e.clientX,
      originY: e.clientY
    });
  });

  nextBtn.addEventListener("click", (e) => {
    if (activeIndex >= sectionList.length - 1) return;
    window.triggerTileSectionBuild({
      targetIndex: activeIndex + 1,
      originX: e.clientX,
      originY: e.clientY
    });
  });

  // Track pointer position for interactive click-origin waves
  window.addEventListener("pointerdown", (e) => {
    lastPointer = { x: e.clientX, y: e.clientY };
  });

  // Intercept all navbar & internal anchor links (<a href="#section-...">)
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;

    if (href === "#") {
      e.preventDefault();
      window.triggerTileSectionBuild({
        targetIndex: 0,
        originX: e.clientX,
        originY: e.clientY
      });
      return;
    }

    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      const parentSection = targetEl.closest('main > div[id^="section-"]') || targetEl;
      window.triggerTileSectionBuild({
        targetEl: parentSection,
        originX: e.clientX,
        originY: e.clientY
      });
    }
  });

  // Optional Left/Right Keyboard Arrow Support when not typing in an input
  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.key === "ArrowRight" && activeIndex < sectionList.length - 1) {
      window.triggerTileSectionBuild({
        targetIndex: activeIndex + 1,
        originX: window.innerWidth - 48,
        originY: window.innerHeight * 0.5
      });
    } else if (e.key === "ArrowLeft" && activeIndex > 0) {
      window.triggerTileSectionBuild({
        targetIndex: activeIndex - 1,
        originX: 48,
        originY: window.innerHeight * 0.5
      });
    }
  });

  // Build matrix immediately and watch <main> for dynamically injected section files
  buildTileMatrix();
  refreshAvailableSections();

  const mainEl = document.querySelector("main");
  if (mainEl) {
    const mutationObserver = new MutationObserver(() => {
      refreshAvailableSections();
    });
    mutationObserver.observe(mainEl, { childList: true, subtree: true });
  }

  window.addEventListener("load", () => {
    refreshAvailableSections();
    window.triggerTileSectionBuild({
      targetIndex: 0,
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
