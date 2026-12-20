import { mountDesktopScreen } from "./desktop-screen.js";

const mount = document.getElementById("portfolio-desktop");
const siteRoot = new URL("../", import.meta.url);

async function loadSharedShell() {
    // Home already contains the shell. Direct page URLs reuse that exact markup.
    if (mount.querySelector(".desktop-screen")) return;
    const response = await fetch(new URL("index.html", siteRoot));
    if (!response.ok) throw new Error("Desktop index is unavailable");
    const index = new DOMParser().parseFromString(await response.text(), "text/html");
    const shared = index.querySelector("#portfolio-desktop");
    if (!shared?.querySelector(".desktop-screen")) throw new Error("Desktop shell is missing from the index");
    mount.replaceChildren(...Array.from(shared.childNodes, node => document.importNode(node, true)));
}

if (mount) {
    const loader = document.getElementById("page-loader");
    const ready = new Promise(resolve => document.addEventListener("portfolio:ready", resolve, { once: true }));
    Promise.all([ready, loadSharedShell()]).then(() => {
        if (!document.getElementById("section-hero")?.firstElementChild) throw new Error("Hero could not be loaded");
        // Keep shared assets rooted after taskbar navigation.
        if (!document.querySelector("base")) {
            const base = document.createElement("base");
            base.href = siteRoot.href;
            document.head.prepend(base);
        }
        mountDesktopScreen(mount);
        if (mount.querySelector(".desktop-dust")) loader?.classList.add("desktop-opening");
        loader?.classList.add("hidden");
    }).catch(error => {
        console.warn("Unable to start the portfolio:", error.message);
        if (!loader) return;
        loader.removeAttribute("aria-hidden");
        loader.setAttribute("role", "alert");
        loader.querySelector(".spinner")?.remove();
        const label = loader.querySelector(".loader-label");
        if (label) label.textContent = "The portfolio could not load. Please refresh to try again.";
    });
}
