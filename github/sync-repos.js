const fs = require("fs");
const path = require("path");

const GITHUB_DIR = path.resolve("github");
const OUTPUT_FILE = path.join(GITHUB_DIR, "repos-data.json");
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

function extractUrlsFromGithubFolder() {
  const urlSet = new Set();
  if (!fs.existsSync(GITHUB_DIR)) return [];

  const files = fs.readdirSync(GITHUB_DIR);
  const urlRegex = /https?:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g;

  for (const file of files) {
    if (file === "repos-data.json" || file === "sync-repos.js") continue;
    if (!file.endsWith(".json") && !file.endsWith(".js")) continue;

    const content = fs.readFileSync(path.join(GITHUB_DIR, file), "utf8");
    const matches = content.match(urlRegex) || [];
    for (const raw of matches) {
      const cleaned = raw.replace(/\.git$/i, "").replace(/\/+$/, "");
      urlSet.add(cleaned);
    }
  }

  return Array.from(urlSet);
}

function parseRepoUrl(rawUrl) {
  const cleaned = rawUrl.trim().replace(/\.git$/i, "").replace(/\/+$/, "");
  const match = cleaned.match(/github\.com\/([^/]+)\/([^/]+)/i);
  if (!match) {
    throw new Error(`Invalid GitHub repository URL: ${rawUrl}`);
  }
  return { owner: match[1], repo: match[2] };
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
