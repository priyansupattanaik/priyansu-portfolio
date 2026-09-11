import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import data from "../data/data";

const publicPathExists = (assetPath: string) =>
  existsSync(join(process.cwd(), "public", assetPath.replace(/^\//, "")));

describe("portfolio data", () => {
  it("keeps navigation section ids unique and populated", () => {
    const ids = data.sections.map((section) => section.id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(["home", "about", "skills", "projects", "experience", "certifications"]));
  });

  it("references existing local portfolio assets", () => {
    expect(publicPathExists(data.personalInfo.resumeUrl)).toBe(true);
    expect(publicPathExists(data.personalInfo.profileImage)).toBe(true);

    for (const project of data.projects) {
      expect(project.name.trim()).not.toBe("");
      expect(project.description.trim()).not.toBe("");
      expect(project.technologies.length).toBeGreaterThan(0);
      expect(publicPathExists(project.image), project.image).toBe(true);
    }
  });

  it("uses valid contact and project link formats", () => {
    for (const link of data.socialLinks) {
      expect(link.url).toMatch(/^(https?:\/\/|mailto:)/);
    }

    for (const project of data.projects.filter((item) => item.liveUrl)) {
      expect(project.liveUrl).toMatch(/^https:\/\//);
    }
  });

  it("brands the owner as AI Engineer", () => {
    expect(data.personalInfo.title).toBe("AI Engineer");
  });
});
