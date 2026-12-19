import { loadProfiles } from "./profiles.js";

const root = document.getElementById("section-contact");
const list = root?.querySelector("[data-contact-links]");
const status = root?.querySelector("[data-contact-status]");

const routes = {
    linkedin: "Work and collaborations",
    x: "Ideas and conversations",
    instagram: "Casual hello",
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

        [...featured, ...other].forEach(({ id, label, href }, index) => {
            const item = document.createElement("li");
            const link = document.createElement("a");
            const number = document.createElement("span");
            const content = document.createElement("span");
            const title = document.createElement("strong");
            const description = document.createElement("small");
            const arrow = document.createElement("span");

            link.className = "contact-link";
            link.href = href;
            number.className = "contact-link-number";
            number.setAttribute("aria-hidden", "true");
            number.textContent = String(index + 1).padStart(2, "0");
            title.textContent = label;
            description.textContent = Object.hasOwn(routes, id) ? routes[id] : "Open profile";
            arrow.className = "contact-link-arrow";
            arrow.setAttribute("aria-hidden", "true");
            arrow.textContent = "↗";

            content.append(title, description);
            link.append(number, content, arrow);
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
