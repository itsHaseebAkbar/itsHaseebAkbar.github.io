(function () {
  window.initPageScroll = function initPageScroll() {
    if (window.__pageScrollInitialized) return;
    window.__pageScrollInitialized = true;

    const overlay = document.getElementById("dimensional-jump-overlay");
    const canvas = document.getElementById("jump-warp-canvas");
    const targetLabelEl = document.getElementById("jump-hud-target");
    const modeLabelEl = document.getElementById("jump-hud-mode");
    const mainEl = document.querySelector("main");

    const ctx = canvas ? canvas.getContext("2d") : null;
    const GRID_SIZE = 32;
    const WIPE_DURATION_MS = 660;
    const JUMP_COOLDOWN_MS = 760;
    const NAV_HEIGHT = 68;

    let isJumping = false;
    let wipeDirection = 1;
    let wipeStartTime = 0;
    let animFrameId = null;

    const SECTOR_LABELS = {
      "section-hero":       "01 // ORIGIN CORE",
      "section-github":     "02 // REPO VAULT",
      "section-about":      "03 // ENTITY PROFILE",
      "section-skills":     "04 // KNOWLEDGE GRAPH",
      "section-projects":   "05 // WORK ARTIFACTS",
      "section-experience": "06 // TIMELINE LOGS",
      "section-contact":    "07 // TRANSMISSION"
    };

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function renderLaserGridWipe(now) {
      if (!isJumping || !ctx) return;

      const elapsed = now - wipeStartTime;
      const rawProgress = Math.min(1, elapsed / WIPE_DURATION_MS);
      const progress = easeInOutCubic(rawProgress);

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const sweepY = wipeDirection > 0 ? progress * h : (1 - progress) * h;

      // 1. Etch Vertical 32px Grid Lines from Origin Edge to Laser Front
      const cols = Math.ceil(w / GRID_SIZE);
      const startX = (w % GRID_SIZE) * 0.5;

      for (let c = 0; c <= cols; c++) {
        const x = startX + c * GRID_SIZE;
        const isMajor = c % 4 === 0;
        ctx.beginPath();
        ctx.moveTo(x, wipeDirection > 0 ? 0 : h);
        ctx.lineTo(x, sweepY);
        ctx.strokeStyle = isMajor ? "rgba(56, 189, 248, 0.24)" : "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = isMajor ? 1.15 : 0.8;
        ctx.stroke();

        if (isMajor && rawProgress > 0.04 && rawProgress < 0.96) {
          ctx.beginPath();
          ctx.arc(x, sweepY, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // 2. Trace Horizontal 32px Grid Lines Outward from Center
      const rows = Math.ceil(h / GRID_SIZE);
      for (let r = 0; r <= rows; r++) {
        const y = r * GRID_SIZE;
        const passed = wipeDirection > 0 ? sweepY >= y : sweepY <= y;
        if (!passed) continue;

        const distFromLaser = Math.abs(sweepY - y);
        const freshness = Math.max(0, 1 - distFromLaser / 140);
        const halfSpan = w * 0.5 * Math.min(1, freshness * 1.4 + 0.35);
        const isMajor = r % 4 === 0;

        ctx.beginPath();
        ctx.moveTo(w * 0.5 - halfSpan, y);
        ctx.lineTo(w * 0.5 + halfSpan, y);
        ctx.strokeStyle =
          freshness > 0.15
            ? `rgba(56, 189, 248, ${(0.12 + freshness * 0.45).toFixed(3)})`
            : isMajor
              ? "rgba(245, 158, 11, 0.18)"
              : "rgba(255, 255, 255, 0.07)";
        ctx.lineWidth = freshness > 0.2 ? 1.25 : 0.8;
        ctx.stroke();

        if (isMajor && freshness > 0.25) {
          for (let c = 0; c <= cols; c += 4) {
            ctx.beginPath();
            ctx.arc(startX + c * GRID_SIZE, y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 158, 11, ${(freshness * 0.9).toFixed(2)})`;
            ctx.fill();
          }
        }
      }

      // 3. Sweeping Laser Beam + Core Filament
      const beamGrad = ctx.createLinearGradient(0, sweepY - 26, 0, sweepY + 26);
      beamGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      beamGrad.addColorStop(0.45, "rgba(56, 189, 248, 0.28)");
      beamGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.92)");
      beamGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.28)");
      beamGrad.addColorStop(1, "rgba(245, 158, 11, 0)");

      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, sweepY - 26, w, 52);

      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.lineTo(w, sweepY);
      ctx.strokeStyle = "#ffffff";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (rawProgress < 1) {
        animFrameId = requestAnimationFrame(renderLaserGridWipe);
      }
    }

    function getActiveSections() {
      return Array.from(document.querySelectorAll("main > div")).filter(
        (el) => el.children.length > 0
      );
    }

    function getCurrentSectionIndex(sections) {
      const scrollPos = window.scrollY + NAV_HEIGHT + window.innerHeight * 0.35;
      let currentIdx = 0;
      sections.forEach((sec, idx) => {
        if (scrollPos >= sec.offsetTop) currentIdx = idx;
      });
      return currentIdx;
    }

    function jumpToSection(targetEl) {
      if (!targetEl || isJumping) return;
      isJumping = true;

      const targetTop = Math.max(
        0,
        targetEl.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT
      );
      wipeDirection = targetTop >= window.scrollY ? 1 : -1;

      if (targetLabelEl) {
        targetLabelEl.textContent =
          SECTOR_LABELS[targetEl.id] || targetEl.id.replace("section-", "").toUpperCase();
      }
      if (modeLabelEl) {
        modeLabelEl.textContent =
          wipeDirection > 0 ? "LASER TRACE // SCANNING DOWN" : "LASER TRACE // SCANNING UP";
      }

      if (mainEl) {
        mainEl.style.setProperty("--jump-shift", wipeDirection > 0 ? "-12px" : "12px");
        mainEl.classList.remove("is-dimensional-jumping");
        void mainEl.offsetWidth;
        mainEl.classList.add("is-dimensional-jumping");
      }

      if (overlay) {
        wipeStartTime = performance.now();
        overlay.classList.add("is-active");
        if (animFrameId) cancelAnimationFrame(animFrameId);
        animFrameId = requestAnimationFrame(renderLaserGridWipe);
      }

      // Teleport scroll position cleanly at the midpoint of the laser pass
      setTimeout(() => {
        window.scrollTo({ top: targetTop, behavior: "instant" });
      }, 310);

      setTimeout(() => {
        if (overlay) overlay.classList.remove("is-active");
        if (mainEl) mainEl.classList.remove("is-dimensional-jumping");
        if (animFrameId) cancelAnimationFrame(animFrameId);
        isJumping = false;
      }, JUMP_COOLDOWN_MS);
    }

    // 1. Mouse Wheel / Trackpad Full-Section Jump
    window.addEventListener(
      "wheel",
      (e) => {
        if (e.target.closest(".repo-cartridge")) return; // Keep GitHub card slider intact
        if (Math.abs(e.deltaY) < 12) return;
        e.preventDefault();

        if (isJumping) return;
        const sections = getActiveSections();
        if (!sections.length) return;

        const currentIdx = getCurrentSectionIndex(sections);
        const direction = e.deltaY > 0 ? 1 : -1;
        const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + direction));

        if (nextIdx !== currentIdx) {
          jumpToSection(sections[nextIdx]);
        }
      },
      { passive: false }
    );

    // 2. Keyboard ArrowDown / ArrowUp / PageDown / PageUp
    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.key)) return;

      e.preventDefault();
      if (isJumping) return;

      const sections = getActiveSections();
      const currentIdx = getCurrentSectionIndex(sections);
      const direction = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + direction));

      if (nextIdx !== currentIdx) {
        jumpToSection(sections[nextIdx]);
      }
    });

    // 3. Navbar & Hero Internal Anchor Links (<a href="#section-...">)
    document.addEventListener("click", (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const targetEl = document.querySelector(href);
      if (targetEl && targetEl.children.length > 0) {
        e.preventDefault();
        jumpToSection(targetEl);
      }
    });

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
  };
})();
