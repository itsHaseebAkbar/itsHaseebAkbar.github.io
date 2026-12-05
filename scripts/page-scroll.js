/**
 * Full-Page Section Jump Controller (scripts/page-scroll.js)
 * Exposes window.initPageScroll() so main.js can trigger it once sections load.
 */
(function () {
  window.initPageScroll = function initPageScroll() {
    if (window.__pageScrollInitialized) return;
    window.__pageScrollInitialized = true;

    let isJumping = false;
    const JUMP_COOLDOWN_MS = 750;
    const NAV_HEIGHT = 68;

    function getActiveSections() {
      return Array.from(document.querySelectorAll("main > div")).filter(
        (el) => el.children.length > 0
      );
    }

    function getCurrentSectionIndex(sections) {
      const scrollPos = window.scrollY + NAV_HEIGHT + window.innerHeight * 0.35;
      let currentIdx = 0;

      sections.forEach((sec, idx) => {
        if (scrollPos >= sec.offsetTop) {
          currentIdx = idx;
        }
      });
      return currentIdx;
    }

    function jumpToSection(fromEl, targetEl) {
      if (!targetEl) return;
      isJumping = true;

      if (fromEl) fromEl.classList.add("is-folding-out");

      const top = targetEl.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth"
      });

      setTimeout(() => {
        if (fromEl) fromEl.classList.remove("is-folding-out");
        isJumping = false;
      }, JUMP_COOLDOWN_MS);
    }

    // Mouse wheel / trackpad single-section jump
    window.addEventListener(
      "wheel",
      (e) => {
        // Preserve horizontal card sliding inside GitHub repo cards
        if (e.target.closest(".repo-cartridge")) return;

        if (Math.abs(e.deltaY) < 12) return;
        e.preventDefault();

        if (isJumping) return;

        const sections = getActiveSections();
        if (!sections.length) return;

        const currentIdx = getCurrentSectionIndex(sections);
        const direction = e.deltaY > 0 ? 1 : -1;
        const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + direction));

        if (nextIdx !== currentIdx) {
          jumpToSection(sections[currentIdx], sections[nextIdx]);
        }
      },
      { passive: false }
    );

    // Keyboard ArrowUp / ArrowDown / PageUp / PageDown support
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
        jumpToSection(sections[currentIdx], sections[nextIdx]);
      }
    });
  };
})();
