(function () {
    // Files inside the github/ folder
    const URLS_FILE = "./github/urls.json";
    const DATA_FILE = "./github/repos-data.json";
    const MANIFEST_FILE = "./github/index.json"; // Optional extra JSON/JS file registry
    const REALTIME_POLL_MS = 15000;
    const CARDS_PER_SLIDE = 6;
    const CACHE_KEY = "gh_vault_realtime_cache_v3";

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
        if (!lang) return "#a855f7";
        if (GITHUB_LANGUAGE_COLORS[lang]) return GITHUB_LANGUAGE_COLORS[lang];

        let hash = 2166136261;
        const key = String(lang).toLowerCase();
        for (let i = 0; i < key.length; i++) {
            hash ^= key.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        const hue = Math.abs(hash) % 360;
        return `hsl(${hue}, 76%, 60%)`;
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function truncateTo80(desc) {
        const clean = String(desc ?? "").trim();
        if (!clean) return "";
        if (clean.length <= 80) return clean;
        return clean.slice(0, 80).trimEnd() + "...";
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

    function getMonogram(lang, name) {
        const src = (lang || name || "GH").replace(/[^a-zA-Z0-9+#]/g, "");
        return (src.slice(0, 2) || "GH").toUpperCase();
    }

    function parseRepoSlug(rawUrl) {
        const cleaned = String(rawUrl || "").trim().replace(/\.git$/i, "").replace(/\/+$/, "");
        const match = cleaned.match(/github\.com\/([^/]+)\/([^/]+)/i);
        if (!match) return null;
        return {
            owner: match[1],
            repo: match[2],
            key: `${match[1]}/${match[2]}`.toLowerCase(),
            url: `https://github.com/${match[1]}/${match[2]}`
        };
    }

    let currentRepos = [];
    let currentSlide = 0;
    let totalSlides = 1;
    let wheelLock = false;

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

        // 1. Read ./github/urls.json
        const urlsPayload = await fetchJsonSafe(URLS_FILE);
        if (Array.isArray(urlsPayload)) {
            urlsPayload.forEach((item) => (typeof item === "string" ? addUrl(item) : addRepoObj(item)));
        } else if (urlsPayload && Array.isArray(urlsPayload.urls)) {
            urlsPayload.urls.forEach(addUrl);
        }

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
            preloadedMap
        };
    }

    // Real-time live GitHub lookup for each registered URL (CORS-safe simple GET)
    async function fetchLiveRepoEntry(parsed, fallbackEntry) {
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
            totalReposEl.textContent = "00";
            activeReposEl.textContent = "No URLs found in github/urls.json";
            totalStarsEl.textContent = "00";
            topStarredEl.textContent = "—";
            totalLangsEl.textContent = "00";
            primaryLangEl.textContent = "—";
            codeWeightEl.textContent = "0 KB";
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

        totalReposEl.textContent = String(repos.length).padStart(2, "0");
        activeReposEl.textContent = `${activeCount} active in last 30 days`;

        totalStarsEl.textContent = String(totalStars).padStart(2, "0");
        topStarredEl.textContent = topStarred ? `Top: ${topStarred.name}` : "—";

        totalLangsEl.textContent = String(sortedLangs.length).padStart(2, "0");
        primaryLangEl.textContent = sortedLangs.length
            ? `Primary: ${sortedLangs[0][0]}`
            : "Primary: —";

        codeWeightEl.textContent = formatCodeWeight(totalWeightKb);
        latestPushEl.textContent = latestPushed
            ? `Latest: ${latestPushed.name} (${formatRelativeUnits(latestPushed.pushed_at)})`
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
                <span class="vault-legend-dot" style="background:${color};box-shadow:0 0 6px ${color};"></span>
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

    function drawSparkline(canvas, repo, color) {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(180, Math.floor(rect.width || 260));
        const height = Math.max(28, Math.floor(rect.height || 30));

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        let seed = 0;
        const key = `${repo.name}:${repo.pushed_at}:${repo.size_kb}`;
        for (let i = 0; i < key.length; i++) {
            seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
        }

        const points = 24;
        const pts = [];
        for (let i = 0; i < points; i++) {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            const norm = (seed % 1000) / 1000;
            const recencyBoost = i > points - 5 ? 0.25 : 0;
            const y = height - 5 - Math.min(0.92, norm * 0.68 + recencyBoost) * (height - 10);
            const x = (i / (points - 1)) * (width - 10) + 5;
            pts.push({ x, y });
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            const xc = (pts[i - 1].x + pts[i].x) / 2;
            const yc = (pts[i - 1].y + pts[i].y) / 2;
            ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, xc, yc);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(last.x, last.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
    }

    function createCardHtml(repo) {
        const lang = repo.primary_language || "Code";
        const color = getLanguageColor(repo.primary_language);
        const monogram = getMonogram(repo.primary_language, repo.name);
        const pushedText = formatRelativeUnits(repo.pushed_at);
        const updatedText = formatRelativeUnits(repo.last_updated);
        const desc80 = truncateTo80(repo.description);

        const demoButton = repo.live_demo_url
            ? `<a href="${escapeHtml(repo.live_demo_url)}" target="_blank" rel="noopener noreferrer" class="cartridge-symbol-btn" title="Live Demo" aria-label="Live Demo">↗</a>`
            : "";

        const codeButton = repo.repo_code_url
            ? `<a href="${escapeHtml(repo.repo_code_url)}" target="_blank" rel="noopener noreferrer" class="cartridge-symbol-btn" title="Source Code" aria-label="Source Code">&lt;/&gt;</a>`
            : "";

        return `
        <article class="repo-cartridge" style="--lang-color: ${color};">
          <div class="cartridge-scan-layer">
            <div class="cartridge-scan-raster"></div>
            <div class="cartridge-scanline"></div>
          </div>

          <div class="cartridge-top-rail">
            <div class="cartridge-timestamps" data-pushed="${escapeHtml(repo.pushed_at)}" data-updated="${escapeHtml(repo.last_updated)}">
              <span>Pushed ${escapeHtml(pushedText)}</span>
              <span>•</span>
              <span>Last ${escapeHtml(updatedText)}</span>
            </div>

            <span class="cartridge-lang-badge">
              <span class="cartridge-lang-dot"></span>
              <span>${escapeHtml(lang)}</span>
            </span>
          </div>

          <div class="cartridge-title-row">
            <div class="cartridge-title-left">
              <span class="cartridge-monogram">${escapeHtml(monogram)}</span>
              <a href="${escapeHtml(repo.repo_code_url)}" target="_blank" rel="noopener noreferrer" class="cartridge-name" title="${escapeHtml(repo.name)}">
                ${escapeHtml(repo.name)}
              </a>
            </div>
            <div class="cartridge-actions">
              ${demoButton}
              ${codeButton}
            </div>
          </div>

          <p class="cartridge-desc">${escapeHtml(desc80)}</p>

          <div class="cartridge-metrics">
            <div class="cartridge-metric-cell">
              <span class="cartridge-metric-k">STARS</span>
              <span class="cartridge-metric-v stars">★ ${repo.stars}</span>
            </div>
            <div class="cartridge-metric-cell">
              <span class="cartridge-metric-k">FORKS</span>
              <span class="cartridge-metric-v">⑂ ${repo.forks}</span>
            </div>
            <div class="cartridge-metric-cell">
              <span class="cartridge-metric-k">WEIGHT</span>
              <span class="cartridge-metric-v">${escapeHtml(formatCodeWeight(repo.size_kb))}</span>
            </div>
          </div>

          <div class="cartridge-pulse-wrap">
            <canvas class="cartridge-sparkline"></canvas>
          </div>

          <div class="cartridge-clone-bar">
            <code class="cartridge-clone-cmd"><span>&gt;</span>${escapeHtml(repo.git_clone_command)}</code>
            <button type="button" class="cartridge-copy-btn" data-clone="${escapeHtml(repo.git_clone_command)}">COPY</button>
          </div>
        </article>
      `;
    }

    function bindCardInteractions(trackEl, repos) {
        const cards = trackEl.querySelectorAll(".repo-cartridge");
        cards.forEach((card, idx) => {
            const repo = repos[idx];
            const canvas = card.querySelector(".cartridge-sparkline");
            if (canvas && repo) {
                drawSparkline(canvas, repo, getLanguageColor(repo.primary_language));
            }

            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty("--mx", `${x}px`);
                card.style.setProperty("--my", `${y}px`);

                const rx = ((y / rect.height) - 0.5) * -5;
                const ry = ((x / rect.width) - 0.5) * 5;
                card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });

            const copyBtn = card.querySelector(".cartridge-copy-btn");
            if (copyBtn) {
                copyBtn.addEventListener("click", async () => {
                    const cmd = copyBtn.getAttribute("data-clone") || "";
                    if (!cmd) return;
                    try {
                        await navigator.clipboard.writeText(cmd);
                        copyBtn.textContent = "COPIED";
                        copyBtn.classList.add("copied");
                        setTimeout(() => {
                            copyBtn.textContent = "COPY";
                            copyBtn.classList.remove("copied");
                        }, 1600);
                    } catch (_) {
                        copyBtn.textContent = "FAILED";
                        setTimeout(() => {
                            copyBtn.textContent = "COPY";
                        }, 1400);
                    }
                });
            }
        });
    }

    function goToSlide(index) {
        const trackEl = document.getElementById("gh-vault-slider-track");
        const dotsEl = document.getElementById("gh-vault-dots");
        if (!trackEl) return;

        currentSlide = Math.max(0, Math.min(index, totalSlides - 1));
        trackEl.style.transform = `translateX(-${currentSlide * 100}%)`;

        if (dotsEl) {
            dotsEl.querySelectorAll(".vault-dot").forEach((dot, i) => {
                dot.classList.toggle("active", i === currentSlide);
            });
        }
    }

    function renderSlider(repos) {
        const trackEl = document.getElementById("gh-vault-slider-track");
        const dotsEl = document.getElementById("gh-vault-dots");
        if (!trackEl || !dotsEl) return;

        if (!repos.length) {
            totalSlides = 1;
            currentSlide = 0;
            trackEl.innerHTML = `
          <div class="vault-slide-page">
            <div class="vault-empty-state">
              Add repository URLs to github/urls.json to display them here.
            </div>
          </div>
        `;
            dotsEl.innerHTML = "";
            return;
        }

        const pages = [];
        for (let i = 0; i < repos.length; i += CARDS_PER_SLIDE) {
            pages.push(repos.slice(i, i + CARDS_PER_SLIDE));
        }

        totalSlides = pages.length;
        currentSlide = Math.min(currentSlide, totalSlides - 1);

        trackEl.innerHTML = pages
            .map(
                (pageRepos) => `
            <div class="vault-slide-page">
              ${pageRepos.map(createCardHtml).join("")}
            </div>
          `
            )
            .join("");

        dotsEl.innerHTML =
            totalSlides > 1
                ? pages
                    .map(
                        (_, i) =>
                            `<button type="button" class="vault-dot ${i === currentSlide ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
                    )
                    .join("")
                : "";

        dotsEl.querySelectorAll(".vault-dot").forEach((dot) => {
            dot.addEventListener("click", () => {
                goToSlide(Number(dot.getAttribute("data-slide")) || 0);
            });
        });

        bindCardInteractions(trackEl, repos);
        goToSlide(currentSlide);
    }

    function setupCardAwareSlider() {
        const viewport = document.getElementById("gh-vault-slider-viewport");
        if (!viewport) return;

        viewport.addEventListener(
            "wheel",
            (e) => {
                if (totalSlides <= 1) return;
                const hoveredCard = e.target.closest(".repo-cartridge");
                if (!hoveredCard) return;

                const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
                if (Math.abs(delta) < 8) return;

                if (delta > 0 && currentSlide < totalSlides - 1) {
                    e.preventDefault();
                    if (!wheelLock) {
                        wheelLock = true;
                        goToSlide(currentSlide + 1);
                        setTimeout(() => { wheelLock = false; }, 420);
                    }
                } else if (delta < 0 && currentSlide > 0) {
                    e.preventDefault();
                    if (!wheelLock) {
                        wheelLock = true;
                        goToSlide(currentSlide - 1);
                        setTimeout(() => { wheelLock = false; }, 420);
                    }
                }
            },
            { passive: false }
        );

        let touchStartX = 0;
        viewport.addEventListener(
            "touchstart",
            (e) => {
                touchStartX = e.changedTouches[0].clientX;
            },
            { passive: true }
        );

        viewport.addEventListener(
            "touchend",
            (e) => {
                if (totalSlides <= 1) return;
                const dx = touchStartX - e.changedTouches[0].clientX;
                if (Math.abs(dx) > 45) {
                    goToSlide(dx > 0 ? currentSlide + 1 : currentSlide - 1);
                }
            },
            { passive: true }
        );
    }

    function refreshRelativeTimestamps() {
        document.querySelectorAll(".cartridge-timestamps").forEach((el) => {
            const pushed = el.getAttribute("data-pushed");
            const updated = el.getAttribute("data-updated");
            const spans = el.querySelectorAll("span");
            if (spans.length >= 3) {
                spans[0].textContent = `Pushed ${formatRelativeUnits(pushed)}`;
                spans[2].textContent = `Last ${formatRelativeUnits(updated)}`;
            }
        });
    }

    async function syncAllRepositories() {
        const pill = document.getElementById("gh-vault-sync-trigger");
        const label = document.getElementById("gh-vault-sync-label");

        if (pill) {
            pill.classList.remove("error");
            pill.classList.add("syncing");
        }
        if (label) label.textContent = "SYNCING...";

        // Hydrate immediately from localStorage cache if available
        if (!currentRepos.length) {
            try {
                const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
                if (Array.isArray(cached) && cached.length) {
                    currentRepos = cached;
                    renderOverallStats(currentRepos);
                    renderSlider(currentRepos);
                }
            } catch (_) { }
        }

        try {
            const { entries, preloadedMap } = await readGithubFolderSources();

            // Render immediately from github/repos-data.json while live updates fetch
            const initialList = entries
                .map((e) => preloadedMap.get(e.key))
                .filter(Boolean);

            if (initialList.length) {
                currentRepos = initialList;
                renderOverallStats(currentRepos);
                renderSlider(currentRepos);
            }

            // Fetch live real-time stats for every URL from github/urls.json & github/repos-data.json
            const liveResults = await Promise.all(
                entries.map((entry) => fetchLiveRepoEntry(entry, preloadedMap.get(entry.key)))
            );

            const resolved = liveResults.filter(Boolean);
            if (resolved.length) {
                currentRepos = resolved;
                try {
                    localStorage.setItem(CACHE_KEY, JSON.stringify(resolved));
                } catch (_) { }
                renderOverallStats(currentRepos);
                renderSlider(currentRepos);
            }

            if (pill) pill.classList.remove("syncing", "error");
            if (label) label.textContent = `LIVE • ${String(currentRepos.length).padStart(2, "0")} ↻`;
        } catch (err) {
            console.error("Repository sync error:", err);
            if (pill) {
                pill.classList.remove("syncing");
                pill.classList.add("error");
            }
            if (label) label.textContent = "RETRY SYNC ↻";
        }
    }

    setupCardAwareSlider();

    const triggerBtn = document.getElementById("gh-vault-sync-trigger");
    if (triggerBtn) {
        triggerBtn.addEventListener("click", syncAllRepositories);
    }

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) syncAllRepositories();
    });

    syncAllRepositories();
    setInterval(syncAllRepositories, REALTIME_POLL_MS);
    setInterval(refreshRelativeTimestamps, 15000);
    window.addEventListener("resize", () => {
        if (currentRepos.length) renderSlider(currentRepos);
    });
})();