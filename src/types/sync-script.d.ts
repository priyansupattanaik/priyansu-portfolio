declare module "*sync-github-projects.mjs" {
  export interface RepoLike {
    name: string;
    description?: string | null;
    owner?: { login: string };
    [key: string]: unknown;
  }

  export function formatRepoTitle(repoName: string): string;
  export function inferCategory(repo: RepoLike, topics?: string[], text?: string): string;
  export function parseShowcaseBlock(readmeText: string | null): Record<string, string> | null;
  export function extractFirstImage(readmeText: string | null, repo: RepoLike, defaultBranch?: string): string | null;
  export function syncProjects(): Promise<unknown[]>;
}
