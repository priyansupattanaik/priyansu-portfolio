import defaultData from '../data/data';

export interface ProjectItem {
  id: number | string;
  name: string;
  description: string;
  category: string;
  technologies: string[];
  image?: string;
  liveUrl?: string;
  codeUrl?: string;
}

// In-memory indexing structures
class PortfolioIndexService {
  private projectsById = new Map<string | number, ProjectItem>();
  private projectsByCategory = new Map<string, ProjectItem[]>();
  private allCategories: string[] = ['All'];
  private queryCache = new Map<string, ProjectItem[]>();

  constructor() {
    this.buildIndex();
  }

  private buildIndex() {
    const projects = defaultData.projects as ProjectItem[];
    const categorySet = new Set<string>();

    for (const project of projects) {
      this.projectsById.set(project.id, project);

      categorySet.add(project.category);
      const list = this.projectsByCategory.get(project.category) || [];
      list.push(project);
      this.projectsByCategory.set(project.category, list);
    }

    this.allCategories = ['All', ...Array.from(categorySet)];
  }

  public getById(id: string | number): ProjectItem | undefined {
    return this.projectsById.get(id);
  }

  public getCategories(): string[] {
    return this.allCategories;
  }

  public getByCategory(category: string): ProjectItem[] {
    if (category === 'All') {
      return defaultData.projects as ProjectItem[];
    }
    return this.projectsByCategory.get(category) || [];
  }

  public searchProjects(query: string): ProjectItem[] {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return defaultData.projects as ProjectItem[];

    // Check query cache
    if (this.queryCache.has(trimmed)) {
      return this.queryCache.get(trimmed)!;
    }

    const projects = defaultData.projects as ProjectItem[];
    const results = projects.filter((p) => {
      return (
        p.name.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.technologies.some((t) => t.toLowerCase().includes(trimmed))
      );
    });

    if (this.queryCache.size > 100) {
      this.queryCache.clear();
    }
    this.queryCache.set(trimmed, results);
    return results;
  }
}

export const portfolioIndex = new PortfolioIndexService();
