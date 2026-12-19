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


let profilesRequest;
export function loadProfiles() {
    profilesRequest ??= (async () => {
        const response = await fetch(new URL("../data/profiles.json", import.meta.url));
        if (!response.ok) throw Error("HTTP " + response.status);
        const profiles = await response.json();
        if (!profiles || typeof profiles !== "object" || Array.isArray(profiles)) throw Error("Invalid profile list");

        return Object.entries(profiles).flatMap(([id, value]) => {
            if (!Object.hasOwn(platforms, id)) return [];
            const platform = platforms[id];
            const href = profileUrl(value, platform, id);
            return href ? [{ id, label: platform.label, href }] : [];
        });
    })();
    return profilesRequest;
}
