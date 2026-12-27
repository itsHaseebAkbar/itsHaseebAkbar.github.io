import { activationPoint, playDust } from "./desktop-dust.js";

(function () {
    // Files inside the github/ folder
    const URLS_FILE = "./github/urls.json";
    const DATA_FILE = "./github/repos-data.json";
    const MANIFEST_FILE = "./github/index.json"; // Optional extra JSON/JS file registry

    // Future-Proof GitHub Linguist Color Registry
    const GITHUB_LANGUAGE_COLORS = {
        JavaScript: "#f1e05a",
        TypeScript: "#3178c6",
        Python: "#3572A5",
        HTML: "#e34c26",
        CSS: "#563d7c",
        SCSS: "#c6538c",
        Shell: "#89e051",
        Bash: "#89e051",
        PowerShell: "#012456",
        "C++": "#f34b7d",
        C: "#555555",
        "C#": "#178600",
        Java: "#b07219",
        Kotlin: "#A97BFF",
        Swift: "#F05138",
        Go: "#00ADD8",
        Rust: "#dea584",
        Ruby: "#701516",
        PHP: "#4F5D95",
        Dart: "#00B4AB",
        Lua: "#000080",
        Perl: "#0298c3",
        R: "#198CE7",
        MATLAB: "#e16737",
        Julia: "#a270ba",
        Scala: "#c22d40",
        Haskell: "#5e5086",
        Elixir: "#6e4a7e",
        Clojure: "#db5855",
        Erlang: "#B83998",
        FSharp: "#b845fc",
        OCaml: "#3be133",
        Zig: "#ec915c",
        Nim: "#ffc200",
        Crystal: "#000100",
        V: "#4f87c4",
        Solidity: "#AA6746",
        Move: "#4a137a",
        Cairo: "#ff4a00",
        Vyper: "#2980b9",
        Assembly: "#6E4C13",
        WebAssembly: "#04133b",
        GLSL: "#5686a5",
        HLSL: "#aace60",
        WGSL: "#1a5e9a",
        ShaderLab: "#222c37",
        Vue: "#41b883",
        Svelte: "#ff3e00",
        Astro: "#ff5a03",
        MDX: "#fcb32c",
        Markdown: "#083fa1",
        JSON: "#292929",
        YAML: "#cb171e",
        TOML: "#9c4221",
        XML: "#0060ac",
        GraphQL: "#e10098",
        SQL: "#e38c00",
        PLpgSQL: "#336790",
        Dockerfile: "#384d54",
        HCL: "#844FBA",
        Nix: "#7e7eff",
        CMake: "#DA3434",
        Makefile: "#427819",
        Batchfile: "#C1F12E",
        ObjectiveC: "#438eff",
        "Objective-C": "#438eff",
        "Objective-C++": "#6866fb",
        Groovy: "#4298b8",
        CoffeeScript: "#244776",
        Elm: "#60B5CC",
        PureScript: "#1D222D",
        Racket: "#3c5caa",
        Scheme: "#1e4aec",
        CommonLisp: "#3fb68b",
        EmacsLisp: "#c065db",
        Fortran: "#4d41b1",
        COBOL: "#005ca5",
        Ada: "#02f88c",
        Pascal: "#E3F171",
        Delphi: "#EE1F35",
        "Visual Basic .NET": "#945db7",
        JupyterNotebook: "#DA5B0B",
        "Jupyter Notebook": "#DA5B0B",
        TeX: "#3D6117",
        Cuda: "#3A4E3A",
        OpenCL: "#ed2e2d",
        Squirrel: "#800000",
        GDScript: "#355570"
    };

    function getLanguageColor(lang) {
        return (lang && Object.hasOwn(GITHUB_LANGUAGE_COLORS, lang))
            ? GITHUB_LANGUAGE_COLORS[lang]
            : "var(--teal)";
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatRelativeUnits(isoDate) {
        if (!isoDate) return "0 minutes ago";
        const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
        const mins = Math.max(1, Math.floor(diffMs / 60000));
        if (mins < 60) {
            return `${mins} ${mins === 1 ? "minute" : "minutes"} ago`;
        }
        const hours = Math.floor(mins / 60);
        if (hours < 24) {
            return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
        }
        const days = Math.floor(hours / 24);
        if (days < 14) {
            return `${days} ${days === 1 ? "day" : "days"} ago`;
        }
        const weeks = Math.floor(days / 7);
        return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
    }

    function formatCodeWeight(kb) {
        const val = Number(kb) || 0;
        if (val >= 1024) {
            return `${(val / 1024).toFixed(1)} MB`;
        }
        return `${val.toLocaleString()} KB`;
    }


    function parseRepoSlug(rawUrl) {
        try {
            const u = new URL(String(rawUrl || "").trim());
            if (u.protocol !== "https:" || u.host !== "github.com" || u.username || u.password) return null;
            const match = u.pathname.match(/^\/([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)\/?$/);
            if (!match) return null;
            const owner = match[1], repo = match[2].replace(/\.git$/i, "");
            if (!repo || repo === "." || repo === "..") return null;
            return { owner, repo, key: (owner + "/" + repo).toLowerCase(), url: "https://github.com/" + owner + "/" + repo };
        } catch (_) { return null; }
    }
    function defaultPagesUrl(parsed) {
        const host = parsed.owner.toLowerCase() + ".github.io";
        return "https://" + host + "/" + (parsed.repo.toLowerCase() === host ? "" : encodeURIComponent(parsed.repo) + "/");
    }

    function httpsPagesUrl(value) {
        if (typeof value !== "string" || !value.trim()) return "";
        try {
            const url = new URL(value);
            return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
        } catch (_) { return ""; }
    }

    function pagesUrlForEntry(raw, parsed) {
        if (!parsed || raw.has_pages === false) return "";
        const saved = httpsPagesUrl(raw.github_pages_url);
        if (saved) return saved;
        const standard = defaultPagesUrl(parsed);
        if (raw.has_pages === true) return standard;
        // Older snapshots only stored the repository homepage; accept the exact Pages path.
        const homepage = httpsPagesUrl(raw.live_demo_url || raw.homepage);
        return homepage.replace(/\/$/, "") === standard.replace(/\/$/, "") ? standard : "";
    }

    function publicMediaUrl(value, useRawImage = false) {
        if (typeof value !== "string" || !value.trim()) return "";
        try {
            const base = document.baseURI;
            const url = new URL(value.trim(), base);
            if ((url.protocol !== "https:" && !(url.protocol === "http:" && url.origin === new URL(base).origin)) ||
                url.username || url.password) return "";
            const blob = useRawImage && url.hostname === "github.com" &&
                url.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
            return blob ? "https://raw.githubusercontent.com/" + blob.slice(1).join("/") : url.href;
        } catch (_) { return ""; }
    }

    function configuredImages(value) {
        if (!Array.isArray(value)) return [];
        return value.flatMap(item => {
            const src = publicMediaUrl(typeof item === "string" ? item : item?.src, true);
            if (!src) return [];
            const alt = typeof item?.alt === "string" ? item.alt.trim() : "";
            return [{ src, alt, source: publicMediaUrl(item?.source) }];
        });
    }

    let currentRepos = [];

    function normalizeRepoEntry(raw) {
        const stats = raw.stats || {};
        const primaryLang =
            raw.primary_language ||
            raw.language ||
            (Array.isArray(raw.languages) && raw.languages[0]) ||
            null;

        const languagesList = Array.isArray(raw.languages) && raw.languages.length
            ? raw.languages
            : primaryLang
                ? [primaryLang]
                : [];

        const repoUrl = raw.repo_code_url || raw.html_url || raw.url || "";
        const cloneUrl = raw.git_clone_url || raw.clone_url || (repoUrl ? `${repoUrl.replace(/\/+$/, "")}.git` : "");
        const cloneCmd = raw.git_clone_command || (cloneUrl ? `git clone ${cloneUrl}` : "");

        return {
            name: raw.name || "",
            full_name: raw.full_name || "",
            description: raw.description || "",
            repo_code_url: repoUrl,
            live_demo_url: raw.live_demo_url || raw.homepage || "",
            github_pages_url: pagesUrlForEntry(raw, parseRepoSlug(repoUrl)),
            primary_language: primaryLang,
            languages: languagesList,
            languages_breakdown: raw.languages_breakdown || null,
            last_updated: raw.last_updated || raw.updated_at || "",
            pushed_at: raw.pushed_at || "",
            git_clone_command: cloneCmd,
            stars: Number(stats.stars ?? raw.stargazers_count ?? raw.stars ?? 0),
            forks: Number(stats.forks ?? raw.forks_count ?? raw.forks ?? 0),
            size_kb: Number(stats.size_kb ?? raw.size ?? raw.size_kb ?? 0)
        };
    }

    async function fetchJsonSafe(path) {
        try {
            const res = await fetch(`${path}?_t=${Date.now()}`, { cache: "no-store" });
            if (!res.ok) return null;
            return await res.json();
        } catch (_) {
            return null;
        }
    }

    // Collects all repository URLs and objects from every JSON/JS file in ./github/
    async function readGithubFolderSources() {
        const urlSet = new Map();
        const preloadedMap = new Map();
        const mediaByRepo = new Map();

        const addUrl = (u) => {
            const parsed = parseRepoSlug(u);
            if (parsed && !urlSet.has(parsed.key)) {
                urlSet.set(parsed.key, parsed);
            }
        };

        const addRepoObj = (obj) => {
            if (!obj || typeof obj !== "object") return;
            const norm = normalizeRepoEntry(obj);
            const parsed = parseRepoSlug(norm.repo_code_url || (norm.full_name ? `https://github.com/${norm.full_name}` : ""));
            if (parsed) {
                if (!urlSet.has(parsed.key)) urlSet.set(parsed.key, parsed);
                preloadedMap.set(parsed.key, norm);
            }
        };

        const addConfigured = item => {
            if (typeof item === "string") return addUrl(item);
            if (!item || typeof item !== "object") return;
            const parsed = parseRepoSlug(item.repo_code_url || item.html_url || item.url ||
                (item.full_name ? "https://github.com/" + item.full_name : ""));
            if (!parsed) return;
            addUrl(parsed.url);
            if (Object.keys(item).some(key => !["url", "repo_code_url", "html_url", "full_name", "images"].includes(key))) {
                addRepoObj(item);
            }
            mediaByRepo.set(parsed.key, configuredImages(item.images));
        };

        // 1. Read ./github/urls.json
        const urlsPayload = await fetchJsonSafe(URLS_FILE);
        const configured = Array.isArray(urlsPayload) ? urlsPayload : urlsPayload?.urls;
        if (Array.isArray(configured)) configured.forEach(addConfigured);

        // 2. Read ./github/repos-data.json
        const dataPayload = await fetchJsonSafe(DATA_FILE);
        const dataList = Array.isArray(dataPayload)
            ? dataPayload
            : dataPayload && Array.isArray(dataPayload.repositories)
                ? dataPayload.repositories
                : [];
        dataList.forEach(addRepoObj);

        // 3. Read optional ./github/index.json manifest (can list additional .json files in github/)
        const manifestPayload = await fetchJsonSafe(MANIFEST_FILE);
        const extraFiles = Array.isArray(manifestPayload)
            ? manifestPayload
            : manifestPayload && Array.isArray(manifestPayload.files)
                ? manifestPayload.files
                : [];

        for (const fileName of extraFiles) {
            if (typeof fileName === "string" && fileName.endsWith(".json")) {
                const cleanPath = fileName.startsWith("./") || fileName.startsWith("github/")
                    ? `./${fileName.replace(/^\.?\//, "")}`
                    : `./github/${fileName}`;
                const extraData = await fetchJsonSafe(cleanPath);
                if (Array.isArray(extraData)) {
                    extraData.forEach((item) => (typeof item === "string" ? addUrl(item) : addRepoObj(item)));
                } else if (extraData && Array.isArray(extraData.repositories)) {
                    extraData.repositories.forEach(addRepoObj);
                } else if (extraData && Array.isArray(extraData.urls)) {
                    extraData.urls.forEach(addUrl);
                }
            }
        }

        // 4. Support any global JS registry attached by a script in github/ (e.g. window.GITHUB_FOLDER_REPOS)
        if (Array.isArray(window.GITHUB_FOLDER_REPOS)) {
            window.GITHUB_FOLDER_REPOS.forEach((item) =>
                typeof item === "string" ? addUrl(item) : addRepoObj(item)
            );
        }

        return {
            entries: Array.from(urlSet.values()),
            preloadedMap,
            mediaByRepo
        };
    }

    // Real-time live GitHub lookup for each registered URL (CORS-safe simple GET)
    async function fetchLiveRepoEntry(parsed, fallbackEntry, markLimited) {
        const bust = Date.now();
        try {
            const [repoRes, langRes] = await Promise.all([
                fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}?_t=${bust}`, {
                    cache: "no-store"
                }),
                fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}/languages?_t=${bust}`, {
                    cache: "no-store"
                })
            ]);

            if ([403, 429].includes(repoRes.status) || [403, 429].includes(langRes.status)) markLimited();
            if (!repoRes.ok) {
                return fallbackEntry || null;
            }

            const repoData = await repoRes.json();
            const langMap = langRes.ok ? await langRes.json() : {};
            const totalBytes = Object.values(langMap).reduce((s, b) => s + Number(b || 0), 0);
            const breakdown = {};

            for (const [lang, bytes] of Object.entries(langMap)) {
                const b = Number(bytes || 0);
                breakdown[lang] = {
                    bytes: b,
                    percentage: totalBytes > 0 ? Number(((b / totalBytes) * 100).toFixed(2)) : 0
                };
            }

            return normalizeRepoEntry({
                name: repoData.name,
                full_name: repoData.full_name,
                description: repoData.description || (fallbackEntry ? fallbackEntry.description : ""),
                repo_code_url: repoData.html_url,
                live_demo_url: repoData.homepage || (fallbackEntry ? fallbackEntry.live_demo_url : ""),
                has_pages: repoData.has_pages,
                github_pages_url: fallbackEntry?.github_pages_url,
                primary_language: repoData.language || (fallbackEntry ? fallbackEntry.primary_language : null),
                languages: Object.keys(langMap).length ? Object.keys(langMap) : (fallbackEntry ? fallbackEntry.languages : []),
                languages_breakdown: Object.keys(breakdown).length ? breakdown : (fallbackEntry ? fallbackEntry.languages_breakdown : null),
                last_updated: repoData.updated_at,
                pushed_at: repoData.pushed_at,
                git_clone_url: repoData.clone_url,
                git_clone_command: `git clone ${repoData.clone_url}`,
                stargazers_count: repoData.stargazers_count,
                forks_count: repoData.forks_count,
                size: repoData.size
            });
        } catch (_) {
            return fallbackEntry || null;
        }
    }

    function renderOverallStats(repos) {
        const totalReposEl = document.getElementById("gh-stat-total-repos");
        const activeReposEl = document.getElementById("gh-stat-active-repos");
        const totalStarsEl = document.getElementById("gh-stat-total-stars");
        const topStarredEl = document.getElementById("gh-stat-top-starred");
        const totalLangsEl = document.getElementById("gh-stat-total-langs");
        const primaryLangEl = document.getElementById("gh-stat-primary-lang");
        const codeWeightEl = document.getElementById("gh-stat-code-weight");
        const latestPushEl = document.getElementById("gh-stat-latest-push");
        const langBarEl = document.getElementById("gh-vault-lang-bar");
        const langLegendEl = document.getElementById("gh-vault-lang-legend");

        if (!repos.length) {
            totalReposEl.textContent = String(currentRepos.length);
            activeReposEl.textContent = "";
            totalStarsEl.textContent = "\u2014";
            topStarredEl.textContent = "—";
            totalLangsEl.textContent = "\u2014";
            primaryLangEl.textContent = "—";
            codeWeightEl.textContent = "\u2014";
            latestPushEl.textContent = "—";
            langBarEl.innerHTML = "";
            langLegendEl.innerHTML = `<span class="vault-legend-item">No language data available</span>`;
            return;
        }

        const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
        const activeCount = repos.filter(
            (r) => r.pushed_at && Date.now() - new Date(r.pushed_at).getTime() <= thirtyDaysMs
        ).length;

        const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
        const topStarred = [...repos].sort((a, b) => b.stars - a.stars)[0];

        const totalWeightKb = repos.reduce((sum, r) => sum + r.size_kb, 0);
        const latestPushed = [...repos]
            .filter((r) => r.pushed_at)
            .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))[0];

        const langWeights = {};
        repos.forEach((repo) => {
            if (repo.languages_breakdown && Object.keys(repo.languages_breakdown).length) {
                for (const [lang, info] of Object.entries(repo.languages_breakdown)) {
                    const bytes = Number(info && info.bytes) || 0;
                    langWeights[lang] = (langWeights[lang] || 0) + (bytes > 0 ? bytes : 1);
                }
            } else if (repo.languages.length) {
                repo.languages.forEach((lang) => {
                    langWeights[lang] = (langWeights[lang] || 0) + Math.max(repo.size_kb, 1);
                });
            }
        });

        const sortedLangs = Object.entries(langWeights).sort((a, b) => b[1] - a[1]);
        const totalLangWeight = sortedLangs.reduce((sum, [, w]) => sum + w, 0);

        totalReposEl.textContent = String(currentRepos.length);
        activeReposEl.textContent = `${activeCount} active in 30 days`;

        totalStarsEl.textContent = String(totalStars);
        topStarredEl.textContent = topStarred ? `Top: ${projectTitle(topStarred)}` : "—";

        totalLangsEl.textContent = String(sortedLangs.length);
        primaryLangEl.textContent = sortedLangs.length
            ? `Primary: ${sortedLangs[0][0]}`
            : "Primary: —";

        codeWeightEl.textContent = formatCodeWeight(totalWeightKb);
        latestPushEl.textContent = latestPushed
            ? `Last push: ${formatRelativeUnits(latestPushed.pushed_at)}`
            : "—";

        if (sortedLangs.length && totalLangWeight > 0) {
            langBarEl.innerHTML = sortedLangs
                .map(([lang, weight]) => {
                    const pct = ((weight / totalLangWeight) * 100).toFixed(2);
                    const color = getLanguageColor(lang);
                    return `<div class="vault-lang-seg" style="width:${pct}%;background:${color};" title="${escapeHtml(lang)}: ${pct}%"></div>`;
                })
                .join("");

            langLegendEl.innerHTML = sortedLangs
                .slice(0, 6)
                .map(([lang, weight]) => {
                    const pct = Math.round((weight / totalLangWeight) * 100);
                    const color = getLanguageColor(lang);
                    return `
              <span class="vault-legend-item">
                <span class="vault-legend-dot" style="--legend-color:${color};"></span>
                <span>${escapeHtml(lang)} ${pct}%</span>
              </span>
            `;
                })
                .join("");
        } else {
            langBarEl.innerHTML = "";
            langLegendEl.innerHTML = `<span class="vault-legend-item">No language breakdown detected</span>`;
        }
    }


    const catalog = document.getElementById("gh-vault-repositories");
    const state = document.getElementById("gh-vault-state");
    const stage = catalog?.closest(".vault-stage");
    const pager = stage?.parentElement.querySelector(".vault-pager");
    const numbers = pager?.querySelector(".vault-project-numbers");
    const announcement = pager?.querySelector(".vault-project-announcement");
    const previous = pager?.querySelector('[data-vault-step="-1"]');
    const next = pager?.querySelector('[data-vault-step="1"]');
    if (!catalog || !state || !stage || !numbers || !announcement || !previous || !next) return;
    let activeIndex = 0, renderedNumbers = "";
    let activeImage = 0;
    let pending = false, refreshedAt = 0, rendered = "";
    const displayNames = new Map([
        ["itshaseebakbar/android-resoulation-and-dpi-changer", "Android Resolution & DPI Changer"],
        ["itshaseebakbar/itshaseebakbar.github.io", "Portfolio website"],
        ["itshaseebakbar/internet-downloader", "Internet Downloader"],
        ["itshaseebakbar/zeroscript", "ZeroScript"]
    ]);
    const descriptions = new Map([
        ["itshaseebakbar/android-resoulation-and-dpi-changer", "Change Android screen resolution and interface density using ADB."],
        ["itshaseebakbar/itshaseebakbar.github.io", "The source of this portfolio and its desktop-style navigation."],
        ["itshaseebakbar/internet-downloader", "Download batches of links, with progress, pause, and cancel controls."],
        ["itshaseebakbar/zeroscript", "A local-first visual website builder with a free canvas, responsive layouts, editable effects and motion, and portable website exports."]
    ]);
    const dateFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

    function projectTitle(repo) {
        const parsed = parseRepoSlug(repo.repo_code_url);
        return displayNames.get(parsed?.key) || repo.name || parsed?.repo || "";
    }

    function galleryTemplate(count, title) {
        return `<div class="vault-gallery" role="group" aria-label="Screenshots for ${escapeHtml(title)}">
          <div class="vault-gallery-frame" aria-busy="true"></div>
          <div class="vault-gallery-controls">
            ${count > 1 ? '<button class="ui-button" type="button" data-gallery-step="-1" aria-label="Previous screenshot"><span aria-hidden="true">&#8592;</span></button>' : ""}
            <span class="vault-gallery-count" role="status"></span>
            ${count > 1 ? '<button class="ui-button" type="button" data-gallery-step="1" aria-label="Next screenshot"><span aria-hidden="true">&#8594;</span></button>' : ""}
            <a class="ui-button vault-gallery-source" target="_blank" rel="noopener noreferrer" hidden>Full image <span aria-hidden="true">&#8599;</span></a>
          </div>
        </div>`;
    }

    function repoRow(repo) {
        const parsed = parseRepoSlug(repo.repo_code_url);
        if (!parsed) return "";
        const language = repo.primary_language || "Language not listed";
        const title = projectTitle(repo);
        const description = descriptions.get(parsed.key) || repo.description;
        const color = getLanguageColor(repo.primary_language);
        const date = new Date(repo.pushed_at);
        const pushed = Number.isNaN(date.getTime()) ? "" :
            `<div><dt>Last push</dt><dd><time datetime="${escapeHtml(repo.pushed_at)}">${escapeHtml(dateFormat.format(date))}</time></dd></div>`;
        const activity = repo.pending ? "" :
            `<div><dt>Stars</dt><dd>${Number(repo.stars) || 0}</dd></div><div><dt>Forks</dt><dd>${Number(repo.forks) || 0}</dd></div>`;
        const clone = "git clone " + parsed.url + ".git";
        const pages = httpsPagesUrl(repo.github_pages_url);
        return `<li class="vault-repo-row${repo.images?.length ? " has-gallery" : ""}" style="--repo-lang: ${color}">
          <div class="vault-repo-copy">
            <h2>${escapeHtml(title)}</h2>
            ${description ? `<p>${escapeHtml(description)}</p>` : ""}
          </div>
          <div class="vault-repo-details">
            <dl class="vault-repo-meta">
              <div><dt>Language</dt><dd class="vault-repo-language"><i aria-hidden="true"></i>${escapeHtml(language)}</dd></div>
              ${activity}${pushed}
            </dl>
            <div class="vault-repo-actions">
              <a class="ui-button vault-repo-link" title="${escapeHtml(title)}" href="${escapeHtml(parsed.url)}">View on GitHub <span aria-hidden="true">&#8599;</span></a>
              ${pages ? `<a class="ui-button vault-live-link" href="${escapeHtml(pages)}" target="_blank" rel="noopener noreferrer">View live site <span aria-hidden="true">&#8599;</span></a>` : ""}
              <button class="ui-button vault-copy" type="button" data-clone="${escapeHtml(clone)}" aria-label="Copy clone command for ${escapeHtml(title)}">Copy clone</button>
            </div>
          </div>
          ${repo.images?.length ? galleryTemplate(repo.images.length, title) : ""}
        </li>`;
    }

    function mountGallery(row, images) {
        const gallery = row?.querySelector(".vault-gallery");
        if (!gallery || !images?.length) return;

        const frame = gallery.querySelector(".vault-gallery-frame");
        const counter = gallery.querySelector(".vault-gallery-count");
        const openImage = gallery.querySelector(".vault-gallery-source");
        const broken = new Set();
        let index = Math.min(activeImage, images.length - 1);

        function show(step = 0) {
            if (broken.size === images.length) {
                const restoreFocus = gallery.contains(document.activeElement);
                gallery.remove();
                row.classList.remove("has-gallery");
                if (restoreFocus) row.querySelector(".vault-repo-link")?.focus({ preventScroll: true });
                return;
            }
            index = (index + step + images.length) % images.length;
            while (broken.has(index)) index = (index + (step < 0 ? -1 : 1) + images.length) % images.length;
            activeImage = index;
            const selected = images[index];
            const img = document.createElement("img");
            img.alt = selected.alt || "Project screenshot " + (index + 1);
            img.decoding = "async";
            img.referrerPolicy = "no-referrer";
            counter.textContent = images.length > 1 ? (index + 1) + " / " + images.length : "";
            openImage.hidden = true;
            frame.setAttribute("aria-busy", "true");
            img.addEventListener("load", () => {
                if (frame.firstElementChild !== img || !gallery.isConnected) return;
                frame.setAttribute("aria-busy", "false");
                openImage.href = selected.source || selected.src;
                openImage.firstChild.nodeValue = selected.source ? "Image source " : "Full image ";
                openImage.hidden = false;
            }, { once: true });
            img.addEventListener("error", () => {
                if (frame.firstElementChild !== img || !gallery.isConnected) return;
                broken.add(index);
                show(step < 0 ? -1 : 1);
            }, { once: true });
            frame.replaceChildren(img);
            img.src = selected.src;
        }

        gallery.addEventListener("click", event => {
            const button = event.target.closest("[data-gallery-step]");
            if (button) show(Number(button.dataset.galleryStep));
        });
        gallery.addEventListener("keydown", event => {
            if (event.altKey || event.ctrlKey || event.metaKey || images.length < 2) return;
            const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
            if (!step) return;
            event.preventDefault();
            show(step);
        });
        show();
    }

    function revealNumber() {
        const selected = numbers.querySelector('[aria-current="true"]');
        if (!selected || !numbers.clientWidth) return;
        const container = numbers.getBoundingClientRect();
        const button = selected.getBoundingClientRect();
        if (button.left < container.left + 4) numbers.scrollLeft += button.left - container.left - 4;
        else if (button.right > container.right - 4) numbers.scrollLeft += button.right - container.right + 4;
    }

    function renderProject(index = activeIndex, interactive = false) {
        const total = currentRepos.length;
        const selected = Math.min(Math.max(0, index), Math.max(0, total - 1));
        const changed = selected !== activeIndex;
        activeIndex = selected;
        if (changed) activeImage = 0;
        const project = currentRepos[activeIndex];
        const row = project ? repoRow(project) : "";
        if (row !== rendered) {
            catalog.innerHTML = row;
            rendered = row;
            mountGallery(catalog.firstElementChild, project?.images);
        }
        const titleList = JSON.stringify(currentRepos.map(projectTitle));
        if (titleList !== renderedNumbers) {
            const focused = numbers.contains(document.activeElement) ? document.activeElement.dataset.vaultProject : null;
            numbers.innerHTML = currentRepos.map((repo, i) => {
                const position = i + 1;
                return '<button class="ui-button vault-project-number" type="button" data-vault-project="' + i +
                    '" aria-controls="gh-vault-repositories" aria-label="' +
                    escapeHtml(position + ": " + projectTitle(repo)) + '">' + position + "</button>";
            }).join("");
            renderedNumbers = titleList;
            if (focused !== null) numbers.children[Number(focused)]?.focus({ preventScroll: true });
        }
        numbers.querySelector('[aria-current="true"]')?.removeAttribute("aria-current");
        numbers.children[activeIndex]?.setAttribute("aria-current", "true");
        previous.setAttribute("aria-disabled", String(activeIndex === 0));
        next.setAttribute("aria-disabled", String(activeIndex + 1 >= total));
        if (interactive && project && changed) announcement.textContent = projectTitle(project) + ", " + (activeIndex + 1) + " of " + total;
        revealNumber();
    }

    let waitingRows = null;
    function publishRows(repos) {
        if (catalog.contains(document.activeElement)) {
            waitingRows = repos;
            return;
        }
        waitingRows = null;
        currentRepos = repos;
        renderProject();
        renderOverallStats(repos.filter(repo => !repo.pending));
    }
    catalog.addEventListener("focusout", () => {
        queueMicrotask(() => {
            if (catalog.contains(document.activeElement)) return;
            if (waitingRows) publishRows(waitingRows);
            else renderProject();
        });
    });
    let stopProjectDust = null;

    function cancelProjectDust() {
        stopProjectDust?.();
        stopProjectDust = null;
    }

    function switchProject(index, origin, moveFocus = false) {
        const selected = Math.min(Math.max(0, index), Math.max(0, currentRepos.length - 1));
        if (selected === activeIndex) return;
        cancelProjectDust();
        renderProject(selected, true);
        if (moveFocus && pager.contains(document.activeElement)) {
            numbers.children[activeIndex]?.focus({ preventScroll: true });
        }
        stopProjectDust = playDust(stage, [catalog], { duration: 640, origin });
    }

    document.addEventListener("portfolio:route-start", cancelProjectDust);
    pager.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button || button.getAttribute("aria-disabled") === "true") return;
        const origin = activationPoint(event, button);
        if (button.hasAttribute("data-vault-project")) switchProject(Number(button.dataset.vaultProject), origin);
        else if (button.hasAttribute("data-vault-step")) switchProject(activeIndex + Number(button.dataset.vaultStep), origin);
    });
    pager.addEventListener("keydown", event => {
        if (event.altKey || event.ctrlKey || event.metaKey || !event.target.closest("button")) return;
        const total = currentRepos.length;
        if (!total) return;
        const destination = { ArrowLeft: activeIndex - 1, ArrowRight: activeIndex + 1, Home: 0, End: total - 1 }[event.key];
        if (typeof destination !== "number") return;
        event.preventDefault();
        switchProject(destination, activationPoint(event, event.target.closest("button")), true);
    });
    new ResizeObserver(() => revealNumber()).observe(numbers);

    catalog.addEventListener("click", async event => {
        const button = event.target.closest("button[data-clone]");
        if (!button) return;
        try {
            await navigator.clipboard.writeText(button.dataset.clone);
            button.textContent = "Copied";
            state.textContent = "Clone command copied.";
        } catch (_) {
            button.textContent = "Try again";
            state.textContent = "Could not copy the clone command.";
        }
        clearTimeout(button.feedbackTimer);
        button.feedbackTimer = setTimeout(() => { button.textContent = "Copy clone"; }, 1600);
    });

    async function syncAllRepositories() {
        if (pending) return;
        pending = true;
        state.textContent = currentRepos.length ? "" : "Loading repositories…";
        try {
            const { entries, preloadedMap, mediaByRepo } = await readGithubFolderSources();
            if (!entries.length) {
                state.textContent = "No repositories are available yet.";
                return;
            }
            const saved = entries.map(entry => ({
                ...(preloadedMap.get(entry.key) || { name: entry.repo, repo_code_url: entry.url, pending: true }),
                images: mediaByRepo.get(entry.key) || []
            }));
            publishRows(saved);
            state.textContent = "";

            const live = new Array(entries.length);
            let cursor = 0, limited = false;
            const markLimited = () => { limited = true; };
            async function worker() {
                while (!limited && cursor < entries.length) {
                    const i = cursor++;
                    live[i] = await fetchLiveRepoEntry(entries[i], preloadedMap.get(entries[i].key), markLimited);
                }
            }
            await Promise.all(Array.from({ length: Math.min(4, entries.length) }, worker));
            publishRows(saved.map((entry, i) => live[i] ? { ...live[i], images: entry.images } : entry));
            refreshedAt = Date.now();
        } catch (error) {
            console.warn("Unable to refresh GitHub repositories:", error);
            if (!currentRepos.length) state.textContent = "Could not load repositories.";
        } finally {
            pending = false;
        }
    }

    function syncWhenVisible() {
        if (catalog.closest(".desktop-screen-panel:not([hidden])") && !document.hidden && Date.now() - refreshedAt > 120000) {
            syncAllRepositories();
        }
    }
    document.addEventListener("visibilitychange", syncWhenVisible);
    window.addEventListener("resize", syncWhenVisible);
    syncWhenVisible();
})();
