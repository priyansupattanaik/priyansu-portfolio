/** Deduped union of tag lists, keeping the first time each term is seen. */
export function uniqueTags(first: readonly string[], second: readonly string[]): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of [...first, ...second]) {
    if (seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

/** Strip protocol, www, and a trailing slash for a compact host path. */
export function toDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}

/** DOM id for a project article so the command menu can focus it. */
export function projectDomId(name: string): string {
  return `project-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
}

