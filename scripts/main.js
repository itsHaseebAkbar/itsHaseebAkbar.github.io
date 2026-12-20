// Shared section modules, loaded once before the desktop shell is shown.
const PORTFOLIO_SECTIONS = [
    { id: "section-hero", file: "index.html", css: "css/hero.css", js: "scripts/hero.js", module: true },
    { id: "section-about", file: "pages/about.html", css: "css/about.css", js: "scripts/about.js", module: true },
    { id: "section-socials", file: "pages/social-rail.html", css: "css/social-rail.css", js: "scripts/social-rail.js", module: true },
    { id: "section-github", file: "pages/projects.html", css: "css/github.css", js: "scripts/github.js", module: true },
    { id: "section-skills", file: "pages/skills.html", css: "css/skills.css", js: "scripts/skills.js", module: false },
    { id: "section-contact", file: "pages/contact.html", css: "css/contact.css", js: "scripts/contact.js", module: true }
];

function attachStylesheet(href) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
}

function attachScript(src, isModule) {
    if (isModule) return import(new URL(src, document.baseURI).href);
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.body.append(script);
    });
}

async function loadSection({ id, file, css, js, module }, staging) {
    const slot = document.createElement("div");
    slot.id = id;
    staging.append(slot);
    attachStylesheet(css);
    try {
        const selector = 'template[data-portfolio-content="' + id + '"]';
        let content = document.querySelector(selector);
        if (!content) {
            const response = await fetch(new URL(file, document.baseURI));
            if (!response.ok) throw new Error(response.statusText);
            const page = new DOMParser().parseFromString(await response.text(), "text/html");
            content = page.querySelector(selector);
        }
        if (!content) throw new Error("Page content template not found");
        slot.append(content.content.cloneNode(true));
        if (js) await attachScript(js, module);
    } catch (error) {
        console.warn(`Unable to load ${file}:`, error.message);
    }
}

if (document.body.hasAttribute("data-portfolio-entry")) {
    const loader = document.createElement("div");
    loader.id = "page-loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = '<div class="spinner"></div><span class="loader-label">Initializing System</span>';
    const desktop = document.createElement("section");
    desktop.id = "portfolio-desktop";
    desktop.setAttribute("aria-label", "Portfolio desktop");
    desktop.hidden = true;
    document.body.prepend(loader, desktop);
}

window.addEventListener("DOMContentLoaded", async () => {
    const staging = document.createElement("div");
    staging.hidden = true;
    document.body.append(staging);
    await Promise.all(PORTFOLIO_SECTIONS.map(section => loadSection(section, staging)));
    document.dispatchEvent(new Event("portfolio:ready"));
});
