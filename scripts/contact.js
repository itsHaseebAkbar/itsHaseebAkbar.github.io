import { loadProfiles } from "./profiles.js";

const root = document.getElementById("section-contact");
const list = root?.querySelector("[data-contact-links]");
const status = root?.querySelector("[data-contact-status]");

const routes = {
    linkedin: "Research and collaboration",
    x: "Ideas and conversation",
    instagram: "A casual hello",
    github: "Code and project issues"
};
const priority = Object.keys(routes);

async function renderContact() {
    if (!list || !status) return;

    try {
        const profiles = await loadProfiles();
        const byId = new Map(profiles.map(profile => [profile.id, profile]));
        const featured = priority.map(id => byId.get(id)).filter(Boolean);
        const other = profiles.filter(profile => !Object.hasOwn(routes, profile.id));

        [...featured, ...other].forEach(({ id, label, href }) => {
            const item = document.createElement("li");
            const link = document.createElement("a");
            const content = document.createElement("span");
            const title = document.createElement("strong");
            const description = document.createElement("small");
            const arrow = document.createElement("span");

            link.className = "contact-link";
            link.href = href;
            title.textContent = label;
            description.textContent = Object.hasOwn(routes, id) ? routes[id] : "";
            arrow.className = "contact-link-arrow";
            arrow.setAttribute("aria-hidden", "true");
            arrow.textContent = "\u2197";

            content.append(title);
            if (description.textContent) content.append(description);
            link.append(content, arrow);
            item.append(link);
            list.append(item);
        });

        list.hidden = !list.childElementCount;
        status.textContent = list.hidden ? "No contact profiles listed yet." : "";
        status.hidden = !list.hidden;
    } catch (error) {
        status.textContent = "Contact links are unavailable right now.";
        console.warn("Unable to load contact profiles:", error.message);
    }
}

await renderContact();
