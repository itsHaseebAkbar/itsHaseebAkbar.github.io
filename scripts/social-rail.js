import { loadProfiles } from "./profiles.js";

async function renderSocialRail() {
    const rail = document.querySelector("#section-socials .social-rail");
    const list = rail?.querySelector(".social-rail-list");
    const icons = document.querySelector("#social-rail-icons");
    if (!rail || !list || !icons) return;

    try {
        const profiles = await loadProfiles();
        const fragment = document.createDocumentFragment();

        for (const { id, label, href } of profiles) {
            const icon = icons.content.querySelector('[data-platform="' + id + '"]');
            if (!icon) continue;

            const item = document.createElement("li");
            const link = document.createElement("a");
            link.className = "social-rail-link";
            link.href = href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.setAttribute("aria-label", label);
            link.title = label;
            link.append(icon.cloneNode(true));
            item.append(link);
            fragment.append(item);
        }

        list.replaceChildren(fragment);
        rail.hidden = !list.childElementCount;
    } catch (error) {
        console.warn("Unable to load social profiles:", error.message);
    }
}

await renderSocialRail();
