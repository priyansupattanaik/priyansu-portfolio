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
      if (project.image) {
        expect(publicPathExists(project.image), project.image).toBe(true);
      }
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

  it("mirrors the resume: contact, skills, projects, education, certifications", () => {
    expect(data.personalInfo.email).toBe("priyansupattanaikwork@gmail.com");

    const urls = Object.fromEntries(data.socialLinks.map((l) => [l.id, l.url]));
    expect(urls.linkedin).toBe("https://linkedin.com/in/priyansupattanaik");
    expect(urls.github).toBe("https://github.com/priyansupattanaik");
    expect(urls.email).toBe("mailto:priyansupattanaikwork@gmail.com");

    expect(data.skills.map((c) => c.name)).toEqual([
      "Languages",
      "AI & GenAI",
      "ML & Computer Vision",
      "Data",
      "Backend",
      "Databases",
      "Frontend",
      "Tools & Cloud",
    ]);
    for (const category of data.skills) {
      expect(category.skills.length).toBeGreaterThan(0);
      for (const skill of category.skills) {
        expect(skill.name.trim()).not.toBe("");
      }
    }
    const allSkills = data.skills.flatMap((c) => c.skills.map((s) => s.name));
    for (const must of ["LangChain", "RAG", "PyTorch", "FastAPI", "ChromaDB", "Docker", "AWS"]) {
      expect(allSkills).toContain(must);
    }

    expect(data.projects.slice(0, 3).map((p) => p.name)).toEqual([
      "Career Copilot",
      "Vision Guard AI",
      "Prompt LAB",
    ]);
    expect(data.projects).toHaveLength(14);
    expect(data.projects.map((p) => p.name)).toContain("AI-Powered Resume Scanner");

    expect(data.experience).toHaveLength(1);
    expect(data.experience[0]).toMatchObject({
      title: "Full Stack Developer Intern",
      company: "Indoplus",
      location: "Bhubaneswar, India",
    });
    expect(data.experience[0].description).toHaveLength(4);

    expect(data.education.map((e) => e.school)).toEqual([
      "Centre for Development of Advanced Computing (CDAC)",
      "Trident Academy of Technology",
    ]);

    expect(data.certifications.slice(0, 4).map((c) => `${c.title}|${c.issuer}`)).toEqual([
      "Generative AI Foundations|AWS Academy",
      "Full Stack Web Development|Udemy",
      "Prompt Engineering for Generative AI|LinkedIn Learning",
      "Introduction to Generative AI|Google Cloud",
    ]);
    expect(data.certifications).toHaveLength(23);
    expect(data.certifications.map((c) => c.title)).toContain(
      "The Complete Full-Stack Web Development Bootcamp",
    );
  });
});
