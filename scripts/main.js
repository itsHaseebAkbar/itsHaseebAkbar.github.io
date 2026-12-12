// Registry of remaining root-level section files mapped to their target containers
const PORTFOLIO_SECTIONS = [
    { id: "section-navbar", file: "navbar.html", css: "css/navbar.css", js: "scripts/navbar.js", module: false },
    { id: "section-hero", file: "hero.html", css: "css/hero.css", js: "scripts/hero.js", module: true },
    { id: "section-github", file: "github.html", css: "css/github.css", js: "scripts/github.js", module: false },
    { id: "section-about", file: "about.html", css: "css/about.css", js: "scripts/about.js", module: false },
    { id: "section-skills", file: "skills.html", css: "css/skills.css", js: "scripts/skills.js", module: false },
    { id: "section-projects", file: "projects.html" },
    { id: "section-experience", file: "experience.html" },
    { id: "section-contact", file: "contact.html" },
    { id: "section-footer", file: "footer.html" }
];

/**
 * 3D / Canvas Visibility Observer:
 * Allows Three.js or 2D Canvas sections to pause rendering when scrolled off-screen.
 */
window.observeSectionVisibility = function (element, onVisibilityChange) {
    if (!element) return;
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => onVisibilityChange(entry.isIntersecting));
        },
        { threshold: 0.05 }
    );
    observer.observe(element);
};

/**
 * Scroll-Reveal Observer:
 * Triggers `.is-visible` on any element using `.reveal` across dynamically loaded sections.
 */
window.initScrollReveals = function (root = document) {
    const revealObserver = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );
    root.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
};

/**
 * Dynamically fetches CSS and JS files.
 */
function attachStylesheet(href) {
  if (!href || document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function attachScript(src, isModule = false) {
  return new Promise((resolve) => {
    if (!src) return resolve();
    const script = document.createElement("script");
    script.src = src;
    if (isModule) script.type = "module";
    script.onload = resolve;
    script.onerror = resolve; // Fails safely if optional JS is not created yet
    document.body.appendChild(script);
  });
}

/**
 * Dynamically fetches sections HTML,CSS and JS files from the root directory.
 */
async function loadSection({ id, file, css, js, module }) {
  const container = document.getElementById(id);
  if (!container) return;

  attachStylesheet(css);

  try {
    const response = await fetch(new URL(file, window.location.href).href);
    if (!response.ok) return;

    container.innerHTML = await response.text();
    await attachScript(js, Boolean(module));
  } catch (error) {
    console.warn(`Unable to load ${file}:`, error.message);
  }
}

// Initialize all sections and remove loading screen
async function initPortfolio() {
    await Promise.all(PORTFOLIO_SECTIONS.map(loadSection));
    window.initScrollReveals();
    
    const loader = document.getElementById("page-loader");
    requestAnimationFrame(() => {
        // Shared links may be resolved by the browser before the fragments have loaded.
        document.querySelector("main > :target:not(:empty)")?.scrollIntoView({ behavior: "instant" });
        loader?.classList.add("hidden");
        document.getElementById("hero-wrapper")?.classList.add("hero-enter");
    });
}

// Track the viewport, not an individual section or animation canvas.
function initPageGridGlow() {
    const page = document.body;
    const enabled = window.matchMedia(
        "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    let frame = 0;
    let x = 0;
    let y = 0;

    function hide() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        page.classList.remove("has-pointer-glow");
    }

    window.addEventListener("pointermove", (event) => {
        if (!enabled.matches || event.pointerType !== "mouse") return;
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            page.style.setProperty("--grid-pointer-x", x + "px");
            page.style.setProperty("--grid-pointer-y", y + "px");
            page.classList.add("has-pointer-glow");
        });
    }, { capture: true, passive: true });

    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) hide();
    });
    enabled.addEventListener("change", hide);
}

window.addEventListener("DOMContentLoaded", initPortfolio);
window.addEventListener("DOMContentLoaded", initPageGridGlow);
