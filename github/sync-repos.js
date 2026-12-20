const fs = require("fs");
const path = require("path");

const GITHUB_DIR = path.resolve("github");
const OUTPUT_FILE = path.join(GITHUB_DIR, "repos-data.json");
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

function parseRepoUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  try {
    const url = new URL(rawUrl.trim());
    if (url.protocol !== "https:" || url.host !== "github.com" || url.username || url.password) return null;
    const match = url.pathname.match(/^\/([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)\/?$/);
    if (!match) return null;
    const repo = match[2].replace(/\.git$/i, "");
    return repo && repo !== "." && repo !== ".." ? { owner: match[1], repo } : null;
  } catch (_) { return null; }
}

function extractUrlsFromGithubFolder() {
  const urls = new Map();
  if (!fs.existsSync(GITHUB_DIR)) return [];

  function add(entry) {
    const raw = typeof entry === "string" ? entry : entry?.repo_code_url || entry?.html_url || entry?.url ||
      (entry?.full_name ? "https://github.com/" + entry.full_name : "");
    const parsed = parseRepoUrl(raw);
    if (!parsed) return;
    const slug = parsed.owner + "/" + parsed.repo;
    if (!urls.has(slug.toLowerCase())) urls.set(slug.toLowerCase(), "https://github.com/" + slug);
  }

  for (const file of ["urls.json", ...fs.readdirSync(GITHUB_DIR).filter(name => name !== "urls.json")]) {
    if (file === "repos-data.json" || file === "sync-repos.js") continue;
    const filePath = path.join(GITHUB_DIR, file);
    if (file.endsWith(".json") && fs.existsSync(filePath)) {
      // Read repository fields only. Screenshot references are not repositories.
      const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
      const entries = Array.isArray(data) ? data : data?.repositories || data?.urls;
      if (Array.isArray(entries)) entries.forEach(add);
    } else if (file.endsWith(".js")) {
      const matches = fs.readFileSync(filePath, "utf8").match(/https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+/g) || [];
      matches.forEach(add);
    }
  }
  return Array.from(urls.values());
}

async function githubFetch(endpoint) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "github-actions-repo-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  const res = await fetch(`https://api.github.com${endpoint}`, { headers });
  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`GitHub API ${res.status} on ${endpoint}: ${errBody}`);
  }
  return res.json();
}

async function fetchPagesUrl(repoData, fallbackSlug) {
  if (repoData.has_pages !== true) return "";
  const { owner, repo } = parseRepoUrl(repoData.html_url) || fallbackSlug;
  try {
    const pages = await githubFetch(`/repos/${owner}/${repo}/pages`);
    const site = new URL(pages.html_url);
    if (pages.public !== false && site.protocol === "https:" && !site.username && !site.password) return site.href;
  } catch (_) {
    // Pages metadata can be unavailable to the sync token, even for public sites.
  }
  const host = owner.toLowerCase() + ".github.io";
  return "https://" + host + "/" + (repo.toLowerCase() === host ? "" : encodeURIComponent(repo) + "/");
}

async function fetchRepoDetails(rawUrl) {
  const { owner, repo } = parseRepoUrl(rawUrl);

  const [repoData, languagesMap] = await Promise.all([
    githubFetch(`/repos/${owner}/${repo}`),
    githubFetch(`/repos/${owner}/${repo}/languages`),
  ]);

  const totalBytes = Object.values(languagesMap).reduce((sum, b) => sum + b, 0);
  const languagesBreakdown = {};

  for (const [lang, bytes] of Object.entries(languagesMap)) {
    languagesBreakdown[lang] = {
      bytes,
      percentage: totalBytes > 0 ? Number(((bytes / totalBytes) * 100).toFixed(2)) : 0,
    };
  }

  return {
    name: repoData.name,
    full_name: repoData.full_name,
    description: repoData.description || "",
    repo_code_url: repoData.html_url,
    live_demo_url: repoData.homepage || "",
    has_pages: repoData.has_pages === true,
    github_pages_url: await fetchPagesUrl(repoData, { owner, repo }),
    primary_language: repoData.language || null,
    languages: Object.keys(languagesMap),
    languages_breakdown: languagesBreakdown,
    last_updated: repoData.updated_at,
    pushed_at: repoData.pushed_at,
    created_at: repoData.created_at,
    git_clone_url: repoData.clone_url,
    git_clone_command: `git clone ${repoData.clone_url}`,
    stats: {
      stars: repoData.stargazers_count,
      forks: repoData.forks_count,
      watchers: repoData.watchers_count,
      open_issues: repoData.open_issues_count,
      size_kb: repoData.size,
      default_branch: repoData.default_branch,
      topics: repoData.topics || [],
    },
  };
}

async function main() {
  const urls = extractUrlsFromGithubFolder();
  const repositories = [];

  for (const url of urls) {
    console.log(`Syncing ${url}...`);
    const details = await fetchRepoDetails(url);
    repositories.push(details);
  }

  const output = {
    synced_at: new Date().toISOString(),
    total_repositories: repositories.length,
    repositories,
  };

  fs.mkdirSync(GITHUB_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`Updated ${OUTPUT_FILE} with ${repositories.length} repositories.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
