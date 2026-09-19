#!/usr/bin/env node

/**
 * sync-github-projects.mjs
 * 
 * Automatically discovers repositories owned by the user on GitHub that are marked
 * for portfolio showcase, extracts metadata (name, description, category, tech stack,
 * live link, screenshot/image, repo link), and writes to src/data/showcase-projects.json.
 * 
 * Markers supported:
 * 1. GitHub Repository Topic: `portfolio-showcase`
 * 2. README.md marker or comment:
 *    <!-- portfolio-showcase
 *    name: Project Name (optional, defaults to repo name or H1)
 *    category: AI & Machine Learning (optional, inferred from tech/topics)
 *    description: Custom description (optional, defaults to repo description)
 *    image: https://... (optional, defaults to first README image or GitHub OpenGraph)
 *    liveUrl: https://... (optional, defaults to repo homepage)
 *    technologies: Python, FastAPI, React (optional, defaults to repo topics/languages)
 *    -->
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "priyansupattanaik";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const OUTPUT_FILE = path.resolve(__dirname, "../src/data/showcase-projects.json");

const headers = {
  "User-Agent": "Portfolio-Project-Sync-Script",
  Accept: "application/vnd.github.v3+json",
};

if (GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
}

const CATEGORY_RULES = [
  {
    category: "AI & Machine Learning",
    keywords: ["ai", "ml", "machine-learning", "machine learning", "llm", "rag", "yolo", "opencv", "deep learning", "vision", "nlp", "crewai", "langchain", "gemini", "openai", "agent"],
  },
  {
    category: "Developer Tools",
    keywords: ["cli", "tool", "devtools", "security", "npm", "middleware", "extension", "ide", "debugger", "compiler", "linter"],
  },
  {
    category: "Game Development",
    keywords: ["game", "arcade", "gaming", "phaser", "drift", "canvas game", "threejs", "gesture"],
  },
  {
    category: "Frontend UI (Hackathon)",
    keywords: ["hackathon", "retro", "vintage", "ui showcase", "design system", "frontend ui"],
  },
];

export function inferCategory(repo, topics = [], text = "") {
  const combined = `${repo.name} ${repo.description || ""} ${topics.join(" ")} ${text}`.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (combined.includes(kw)) {
        return rule.category;
      }
    }
  }
  return "Web Development";
}

export function formatRepoTitle(repoName) {
  return repoName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAi\b/g, "AI")
    .replace(/\bMl\b/g, "ML")
    .replace(/\bApi\b/g, "API")
    .replace(/\bUi\b/g, "UI");
}

export function parseShowcaseBlock(readmeText) {
  if (!readmeText) return null;

  // Match <!-- portfolio-showcase ... -->, <!-- portfolio showcase ... --> or <!-- showcase ... -->
  const blockRegex = /<!--\s*(?:portfolio[-_\s]*showcase|showcase)([\s\S]*?)-->/i;
  const match = readmeText.match(blockRegex);
  if (!match) return null;

  const content = match[1];
  const metadata = {};
  const lines = content.split("\n");

  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim().toLowerCase();
      const val = line.slice(colonIdx + 1).trim();
      if (key && val) {
        metadata[key] = val;
      }
    }
  }

  return metadata;
}

export function extractFirstImage(readmeText, repo, defaultBranch = "main") {
  if (!readmeText) return null;

  // Search for standard markdown images ![alt](url) or HTML <img src="url">
  const mdImgMatch = readmeText.match(/!\[.*?\]\((https?:\/\/[^\s)]+|\/[^\s)]+|\.\/[^\s)]+|[a-zA-Z0-9_\-./]+\.(?:png|jpg|jpeg|webp|gif|svg))\)/i);
  if (mdImgMatch) {
    let imgUrl = mdImgMatch[1];
    if (imgUrl.startsWith("http://") || imgUrl.startsWith("https://")) {
      return imgUrl;
    }
    // Resolve relative path against raw GitHub content
    imgUrl = imgUrl.replace(/^\.?\//, "");
    return `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/${imgUrl}`;
  }

  const htmlImgMatch = readmeText.match(/<img[^>]+src=["'](https?:\/\/[^"']+|\/[^"']+|\.\/[^"']+|[^"']+\.(?:png|jpg|jpeg|webp|gif|svg))["']/i);
  if (htmlImgMatch) {
    let imgUrl = htmlImgMatch[1];
    if (imgUrl.startsWith("http://") || imgUrl.startsWith("https://")) {
      return imgUrl;
    }
    imgUrl = imgUrl.replace(/^\.?\//, "");
    return `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/${imgUrl}`;
  }

  return null;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 403) {
      const rateRemaining = res.headers.get("x-ratelimit-remaining");
      if (rateRemaining === "0") {
        console.warn(`[sync-github-projects] Rate limit exceeded on GitHub API. Pass GITHUB_TOKEN to bypass.`);
      }
    }
    return null;
  }
  return res.json();
}

async function fetchReadme(repo, defaultBranch = "main") {
  const readmeUrls = [
    `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/README.md`,
    `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/readme.md`,
    `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/README`,
  ];

  for (const url of readmeUrls) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Portfolio-Sync" } });
      if (res.ok) {
        return await res.text();
      }
    } catch {
      // try next
    }
  }
  return null;
}

async function fetchLanguages(languagesUrl) {
  try {
    const data = await fetchJson(languagesUrl);
    if (!data) return [];
    return Object.keys(data).slice(0, 5);
  } catch {
    return [];
  }
}

export async function syncProjects() {
  console.log(`[sync-github-projects] Checking GitHub repositories for @${GITHUB_USERNAME}...`);

  const repos = await fetchJson(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`);
  if (!Array.isArray(repos)) {
    console.warn(`[sync-github-projects] Could not fetch repositories (received ${typeof repos}). Keeping existing showcase-projects.json.`);
    return [];
  }

  console.log(`[sync-github-projects] Fetched ${repos.length} public repositories. Scanning for showcase markers...`);

  const showcaseList = [];

  for (const repo of repos) {
    if (repo.fork) continue; // Skip forked repositories

    const topics = Array.isArray(repo.topics) ? repo.topics.map((t) => t.toLowerCase()) : [];
    const hasTopicMarker = topics.includes("portfolio-showcase") || topics.includes("portfolio-project");

    const defaultBranch = repo.default_branch || "main";
    const readmeText = await fetchReadme(repo, defaultBranch);

    const hasReadmeMention = readmeText && /portfolio[-_\s]*showcase/i.test(readmeText);
    const parsedBlock = parseShowcaseBlock(readmeText);

    // If neither topic nor readme mentions showcase, skip
    if (!hasTopicMarker && !hasReadmeMention && !parsedBlock) {
      continue;
    }

    console.log(`  ✓ Found showcase candidate: ${repo.name}`);

    // Determine technologies
    let techList = [];
    if (parsedBlock?.technologies) {
      techList = parsedBlock.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    } else {
      const langs = await fetchLanguages(repo.languages_url);
      const cleanTopics = topics
        .filter((t) => !["portfolio-showcase", "portfolio-project", "portfolio"].includes(t))
        .map((t) => t.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
      techList = Array.from(new Set([...langs, ...cleanTopics])).slice(0, 6);
      if (techList.length === 0 && repo.language) {
        techList = [repo.language];
      }
    }

    // Determine Name
    const name = parsedBlock?.name || parsedBlock?.title || formatRepoTitle(repo.name);

    // Determine Description
    let description = parsedBlock?.description || repo.description;
    if (!description && readmeText) {
      // Find first readable paragraph from README
      const lines = readmeText
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#") && !l.startsWith("!") && !l.startsWith("[") && !l.startsWith("<") && !l.startsWith("```"));
      if (lines.length > 0) {
        description = lines[0].slice(0, 200);
      }
    }
    if (!description) {
      description = `${name} - An open-source project by ${GITHUB_USERNAME}.`;
    }

    // Determine Category
    const category = parsedBlock?.category || inferCategory(repo, topics, readmeText || "");

    // Determine Image
    let image = parsedBlock?.image;
    if (!image) {
      image = extractFirstImage(readmeText, repo, defaultBranch);
    }
    if (!image) {
      image = `https://opengraph.githubassets.com/1/${GITHUB_USERNAME}/${repo.name}`;
    }

    // Determine Live URL
    let liveUrl = parsedBlock?.liveurl || parsedBlock?.liveUrl || parsedBlock?.demo;
    if (!liveUrl && repo.homepage && /^https?:\/\//i.test(repo.homepage.trim())) {
      liveUrl = repo.homepage.trim();
    }

    showcaseList.push({
      id: `gh-${repo.name.toLowerCase()}`,
      category,
      name,
      description,
      image,
      liveUrl: liveUrl || undefined,
      codeUrl: repo.html_url,
      technologies: techList,
      syncedAt: new Date().toISOString(),
    });
  }

  console.log(`[sync-github-projects] Successfully identified ${showcaseList.length} showcase project(s).`);

  // Write output
  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(showcaseList, null, 2), "utf8");
  console.log(`[sync-github-projects] Saved to: ${OUTPUT_FILE}`);

  return showcaseList;
}

// If invoked directly from CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  syncProjects().catch((err) => {
    console.error("[sync-github-projects] Error during sync:", err);
    process.exit(1);
  });
}
