/* ==========================================================================
   MODULE: GLASSMORPHIC SECTION DECK NAVIGATION (JS)
   File: page-scroll.js (Root Module)
   Controls section switching via Left/Right glass buttons & navbar links
   ========================================================================== */

(function initPageScrollDeck() {
  if (window.__pageScrollDeckLoaded) return;
  window.__pageScrollDeckLoaded = true;

  let activeIndex = 0;
  let sectionList = [];
  let prevBtn = null;
  let nextBtn = null;

  // Lock outer page scroll so each section scrolls independently inside <main>
  function enableDeckLock() {
    document.documentElement.classList.add("section-deck-locked");
    document.body.classList.add("section-deck-locked");
  }

  // Create Left & Right Glassmorphic Navigation Buttons if not already present
  function ensureDeckButtons() {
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
  }

  enableDeckLock();
  ensureDeckButtons();

  // Collect all populated section slots inside <main>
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

  // Instantly switch active section without any transition or snap animation
  function switchToSection({ targetEl = null, targetIndex = null } = {}) {
    refreshAvailableSections();
    if (!sectionList.length) return;

    let nextIdx = activeIndex;
    if (typeof targetIndex === "number") {
      nextIdx = targetIndex;
    } else if (targetEl) {
      const foundIdx = sectionList.indexOf(targetEl);
      if (foundIdx !== -1) nextIdx = foundIdx;
    }

    nextIdx = Math.max(0, Math.min(nextIdx, sectionList.length - 1));
    activeIndex = nextIdx;

    sectionList.forEach((sec, idx) => {
      const isCurrent = idx === activeIndex;
      sec.classList.toggle("is-deck-active", isCurrent);
      if (isCurrent) {
        sec.scrollTop = 0;
      }
    });

    updateGlassButtons();
    window.dispatchEvent(new Event("resize"));
  }

  // Left & Right Glass Button Click Handlers
  prevBtn.addEventListener("click", () => {
    if (activeIndex > 0) {
      switchToSection({ targetIndex: activeIndex - 1 });
    }
  });

  nextBtn.addEventListener("click", () => {
    if (activeIndex < sectionList.length - 1) {
      switchToSection({ targetIndex: activeIndex + 1 });
    }
  });

  // Intercept navbar & internal anchor links (<a href="#section-...">)
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;

    if (href === "#") {
      e.preventDefault();
      switchToSection({ targetIndex: 0 });
      return;
    }

    const targetEl = document.querySelector(href);
    if (targetEl) {
      e.preventDefault();
      const parentSection = targetEl.closest('main > div[id^="section-"]') || targetEl;
      switchToSection({ targetEl: parentSection });
    }
  });

  // Left/Right Keyboard Arrow Support when not typing in form fields
  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.key === "ArrowRight" && activeIndex < sectionList.length - 1) {
      switchToSection({ targetIndex: activeIndex + 1 });
    } else if (e.key === "ArrowLeft" && activeIndex > 0) {
      switchToSection({ targetIndex: activeIndex - 1 });
    }
  });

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
  });
})();
