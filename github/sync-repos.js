const fs = require("fs");
const path = require("path");

const INPUT_FILE = path.resolve("github/urls.json");
const OUTPUT_FILE = path.resolve("github/repos-data.json");
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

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
      license: repoData.license ? repoData.license.spdx_id : null,
      archived: Boolean(repoData.archived),
    },
  };
}

async function main() {
  const rawInput = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));
  const urls = Array.isArray(rawInput) ? rawInput : rawInput.urls || [];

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

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`Updated ${OUTPUT_FILE} with ${repositories.length} entries.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
