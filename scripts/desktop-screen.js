import { activationPoint, playDust } from "./desktop-dust.js";

/* The taskbar supplies the routes; each route reuses its existing section module. */
const siteRoot = new URL("../", import.meta.url);
const pathKey = path => path.replace(/(?:\/index\.html|\/+)$/, "/");

export function mountDesktopScreen(root) {
    const screen = root.querySelector(".desktop-screen");
    const tray = root.querySelector(".desktop-taskbar");
    const status = root.querySelector(".desktop-screen-status");
    const links = [...tray.querySelectorAll("a")];
    const home = "#desktop-home";
    const hero = "#section-hero";
    const entries = new Map();
    const routes = new Map([[pathKey(siteRoot.pathname), home]]);
    let current = null;
    let active = null;

    function addEntry(key, title, source, url, note = false) {
        const panel = document.createElement("section");
        panel.className = "desktop-screen-panel";
        panel.setAttribute("aria-label", title);
        panel.tabIndex = 0;
        panel.hidden = true;
        const content = document.createElement("div");
        content.className = "desktop-window desktop-window-body desktop-screen-content";
        content.dataset.pane = source.id;
        content.toggleAttribute("data-note", note);
        content.append(note ? source.content.cloneNode(true) : source);
        panel.append(content);
        screen.append(panel);
        entries.set(key, { panel, content, title, url });
    }

    const heroSource = document.getElementById(hero.slice(1));
    addEntry(home, "Home", heroSource, siteRoot);
    for (const link of links) {
        const key = link.dataset.desktopPage;
        if (!key) continue;
        const source = document.getElementById(key.slice(1));
        if (!source?.firstElementChild) {
            link.hidden = true;
            continue;
        }
        const url = new URL(link.getAttribute("href"), siteRoot);
        addEntry(key, link.textContent.trim(), source, url);
        routes.set(pathKey(url.pathname), key);
    }
    for (const note of root.querySelectorAll('template[id^="desktop-note-"]')) {
        const name = note.id.slice("desktop-note-".length);
        const key = "#file-" + name;
        addEntry(key, name + ".txt", note, new URL(key, siteRoot), true);
    }
    // Convert internal section links to the corresponding page URLs.
    for (const link of screen.querySelectorAll('a[href^="#"]')) {
        const key = link.hash;
        const entry = entries.get(key);
        if (entry) {
            link.dataset.desktopPage = key;
            link.href = entry.url.href;
        }
    }

    const socials = document.getElementById("section-socials");
    if (socials) root.querySelector("#desktop-socials").append(socials);
    const clock = root.querySelector("[data-desktop-clock]");
    const format = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit", hour12: true
    });
    const tick = () => { clock.textContent = format.format(new Date()) + " PKT"; };
    tick();
    setInterval(tick, 15000);

    function applyRoute(key, { writeHistory = false, focus = false } = {}) {
        const entry = entries.get(key);
        if (!entry) return;
        const changed = entry !== active;
        const destinationTitle = entry.title;
        if (changed) {
            const moveFocus = focus || active?.panel.contains(document.activeElement);
            screen.dispatchEvent(new Event("portfolio:route"));
            if (active) active.panel.hidden = true;
            entry.panel.hidden = false;
            entry.panel.scrollTop = 0;
            active = entry;
            if (moveFocus) entry.panel.focus({ preventScroll: true });
            requestAnimationFrame(() => {
                if (active === entry) window.dispatchEvent(new Event("resize"));
            });
        } else if (key !== current || focus) {
            entry.panel.scrollTop = 0;
            if (focus) entry.panel.focus({ preventScroll: true });
        }
        current = key;
        document.title = destinationTitle + " | Haseeb Akbar";
        status.textContent = destinationTitle;
        for (const link of links) {
            const selected = (link.dataset.desktopPage || home) === key;
            if (selected) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        }
        if (writeHistory) {
            const url = key === home ? siteRoot : entry.url;
            if (url.href !== location.href) history.pushState(null, "", url);
        }
    }

    let stopDust = null;

    function show(key, options = {}) {
        const entry = entries.get(key);
        if (!entry) return;
        if (active === entry) return applyRoute(key, options);
        stopDust?.();
        stopDust = null;
        const entering = Boolean(active);
        if (entering) screen.dispatchEvent(new Event("portfolio:route-start", { bubbles: true }));
        applyRoute(key, options);
        if (entering) stopDust = playDust(screen, [entry.panel], { origin: options.origin });
    }

    root.addEventListener("click", event => {
        if (event.target.closest("button[data-desktop-print]")) {
            window.print();
            return;
        }
        const link = event.target.closest("a[data-desktop-home], a[data-desktop-page]");
        if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const key = link.hasAttribute("data-desktop-home") ? home : link.dataset.desktopPage;
        if (key !== home && !entries.has(key)) return;
        event.preventDefault();
        show(key, { focus: true, writeHistory: true, origin: activationPoint(event, link) });
    });

    function fromAddress() {
        const legacy = location.hash === hero ? home : entries.has(location.hash) ? location.hash : null;
        show(legacy || routes.get(pathKey(location.pathname)) || home);
    }
    window.addEventListener("popstate", fromAddress);
    window.addEventListener("hashchange", fromAddress);
    const preventSurfaceDefault = event => { if (!root.hidden) event.preventDefault(); };
    document.addEventListener("contextmenu", preventSurfaceDefault);
    document.addEventListener("selectstart", preventSurfaceDefault);
    root.hidden = false;
    document.documentElement.classList.add("portfolio-desktop-mode");
    const header = root.querySelector(".desktop-header");
    if (header) {
        const measureHeader = () => {
            const height = header.getBoundingClientRect().height;
            if (height > 0) root.style.setProperty("--desktop-header-height", height + "px");
        };
        measureHeader();
        if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(header);
        else window.addEventListener("resize", measureHeader);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    fromAddress();
    const opening = [header, active?.panel, root.querySelector(".desktop-edge-slot")].filter(Boolean);
    stopDust = playDust(root, opening, { duration: 1120 });
}
