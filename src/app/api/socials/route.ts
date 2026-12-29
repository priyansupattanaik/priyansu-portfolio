import { NextResponse } from "next/server";

export const revalidate = 3600;

type MediumStory = { title: string; date: string };

type SocialsResponse = {
  publicRepos: number | null;
  followers: number | null;
  following: number | null;
  bio: string | null;
  pinnedForks: number | null;
  medium: MediumStory | null;
};

const HEADERS = {
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};

function emptyPayload(): SocialsResponse {
  return {
    publicRepos: null,
    followers: null,
    following: null,
    bio: null,
    pinnedForks: null,
    medium: null,
  };
}

function asCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .trim();
}

function tagText(block: string, name: string): string | null {
  const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  if (!match) return null;
  const text = decodeXml(match[1]);
  return text || null;
}

function formatStoryDate(raw: string): string {
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function parseMedium(xml: string): MediumStory | null {
  const item = xml.match(/<item>([\s\S]*?)<\/item>/i);
  if (!item) return null;
  const title = tagText(item[1], "title");
  const published = tagText(item[1], "pubDate");
  if (!title || !published) return null;
  return { title, date: formatStoryDate(published) };
}

async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "priyansu-portfolio",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(2500),
  });
  if (!response.ok) return null;
  return response.json();
}

export async function GET() {
  const payload = emptyPayload();

  const [userResult, repoResult, mediumResult] = await Promise.allSettled([
    readJson("https://api.github.com/users/priyansupattanaik"),
    readJson("https://api.github.com/repos/priyansupattanaik/career-copilot"),
    fetch("https://medium.com/feed/@priyansupattanaik", {
      headers: { Accept: "application/rss+xml, application/xml, text/xml", "User-Agent": "priyansu-portfolio" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    }),
  ]);

  if (userResult.status === "fulfilled" && userResult.value && typeof userResult.value === "object") {
    const user = userResult.value as Record<string, unknown>;
    payload.publicRepos = asCount(user.public_repos);
    payload.followers = asCount(user.followers);
    payload.following = asCount(user.following);
    payload.bio = typeof user.bio === "string" ? user.bio : null;
  }

  if (repoResult.status === "fulfilled" && repoResult.value && typeof repoResult.value === "object") {
    const repo = repoResult.value as Record<string, unknown>;
    payload.pinnedForks = asCount(repo.forks_count);
  }

  if (mediumResult.status === "fulfilled" && mediumResult.value.ok) {
    try {
      payload.medium = parseMedium(await mediumResult.value.text());
    } catch {
      payload.medium = null;
    }
  }

  return NextResponse.json(payload, { headers: HEADERS });
}
