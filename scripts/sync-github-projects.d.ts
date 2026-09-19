export interface ShowcaseProject {
  id: string;
  category: string;
  name: string;
  description: string;
  image?: string;
  liveUrl?: string;
  codeUrl: string;
  technologies: string[];
  syncedAt: string;
}

export function syncProjects(): Promise<ShowcaseProject[]>;
