const platforms = {
    "github": {
        "label": "GitHub",
        "base": "https://github.com/"
    },
    "instagram": {
        "label": "Instagram",
        "base": "https://www.instagram.com/"
    },
    "x": {
        "label": "X",
        "base": "https://x.com/"
    },
    "linkedin": {
        "label": "LinkedIn",
        "base": "https://www.linkedin.com/in/"
    },
    "codepen": {
        "label": "CodePen",
        "base": "https://codepen.io/"
    },
    "facebook": {
        "label": "Facebook",
        "base": "https://www.facebook.com/"
    },
    "threads": {
        "label": "Threads",
        "base": "https://www.threads.com/@"
    },
    "youtube": {
        "label": "YouTube",
        "base": "https://www.youtube.com/@"
    },
    "tiktok": {
        "label": "TikTok",
        "base": "https://www.tiktok.com/@"
    },
    "website": {
        "label": "Website",
        "base": ""
    },
    "bluesky": {
        "label": "Bluesky",
        "base": "https://bsky.app/profile/"
    },
    "mastodon": {
        "label": "Mastodon",
        "base": ""
    },
    "twitch": {
        "label": "Twitch",
        "base": "https://www.twitch.tv/"
    },
    "discord": {
        "label": "Discord",
        "base": ""
    },
    "reddit": {
        "label": "Reddit",
        "base": "https://www.reddit.com/user/"
    },
    "snapchat": {
        "label": "Snapchat",
        "base": "https://www.snapchat.com/add/"
    },
    "pinterest": {
        "label": "Pinterest",
        "base": "https://www.pinterest.com/"
    },
    "telegram": {
        "label": "Telegram",
        "base": "https://t.me/"
    },
    "medium": {
        "label": "Medium",
        "base": "https://medium.com/@"
    }
};

function profileUrl(value, platform, id) {
    if (typeof value !== "string" || !value.trim()) return null;
    const input = value.trim();
    if (/^https?:\/\//i.test(input)) {
        try {
            const url = new URL(input);
            return url.username || url.password ? null : url.href;
        } catch {
            return null;
        }
    }
    if (!platform.base) return null;
    let handle = input.replace(/^@/, "");
    if (!/^[a-z0-9_][a-z0-9_.-]*$/i.test(handle)) return null;
    if (id === "bluesky" && !handle.includes(".")) handle += ".bsky.social";
    const suffix = id === "instagram" || id === "linkedin" ? "/" : "";
    return platform.base + encodeURIComponent(handle) + suffix;
}

async function renderSocialRail() {
    const rail = document.querySelector("#section-socials .social-rail");
    const list = rail?.querySelector(".social-rail-list");
    const icons = document.querySelector("#social-rail-icons");
    if (!rail || !list || !icons) return;

    try {
        const response = await fetch(new URL("../data/profiles.json", import.meta.url));
        if (!response.ok) throw Error("HTTP " + response.status);
        const profiles = await response.json();
        if (!profiles || typeof profiles !== "object" || Array.isArray(profiles)) return;
        const fragment = document.createDocumentFragment();

        for (const [id, value] of Object.entries(profiles)) {
            if (!Object.hasOwn(platforms, id)) continue;
            const platform = platforms[id];
            const href = profileUrl(value, platform, id);
            const icon = icons.content.querySelector('[data-platform="' + id + '"]');
            if (!href || !icon) continue;

            const item = document.createElement("li");
            const link = document.createElement("a");
            link.className = "social-rail-link";
            link.href = href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.setAttribute("aria-label", platform.label);
            link.title = platform.label;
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
