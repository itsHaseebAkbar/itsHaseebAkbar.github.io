// Registry of remaining root-level section files mapped to their target containers
const PORTFOLIO_SECTIONS = [
    { id: "section-navbar", file: "navbar.html", css: "css/navbar.css", js: "scripts/navbar.js", module: false },
    { id: "section-hero", file: "hero.html", css: "css/hero.css", js: "scripts/hero.js", module: true },
    { id: "section-socials", file: "social-rail.html", css: "css/social-rail.css", js: "scripts/social-rail.js", module: true },
    { id: "section-github", file: "github.html", css: "css/github.css", js: "scripts/github.js", module: false },
    { id: "section-about", file: "about.html", css: "css/about.css", js: "scripts/about.js", module: false },
    { id: "section-skills", file: "skills.html", css: "css/skills.css", js: "scripts/skills.js", module: false },
    { id: "section-projects", file: "projects.html" },
    { id: "section-experience", file: "experience.html" },
    { id: "section-contact", file: "contact.html", css: "css/contact.css", js: "scripts/contact.js", module: true },
    { id: "section-footer", file: "footer.html" }
];

/**
 * 3D / Canvas Visibility Observer:
 * Allows visual sections to pause rendering when scrolled off-screen.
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
  if (!src) return Promise.resolve();
  // A module can await its data before its section is ready for anchor alignment.
  if (isModule) return import(new URL(src, window.location.href).href);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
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
    const hero = document.getElementById("section-hero");
    const socials = document.getElementById("section-socials");
    // Keep inline socials with Hero; the desktop rail stays fixed.
    if (hero?.firstElementChild && socials) hero.append(socials);
    window.initScrollReveals();
    
    const loader = document.getElementById("page-loader");
    requestAnimationFrame(() => {
        // Resolve explicit shared links after the fragments have loaded.
        const target = document.querySelector("main > :target:not(:empty), #section-footer:target:not(:empty)");
        if (target) {
            const root = document.documentElement;
            const navOffset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
            window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - navOffset, behavior: "instant" });
        }
        loader?.classList.add("hidden");
        document.dispatchEvent(new Event("portfolio:ready"));
        document.getElementById("hero-wrapper")?.classList.add("hero-enter");
    });
}

window.addEventListener("DOMContentLoaded", initPortfolio);
