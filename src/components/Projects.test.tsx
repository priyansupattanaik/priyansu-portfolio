import { describe, it, expect } from "vitest";
import data from "../data/data";
import { portfolioIndex } from "../utils/portfolioIndex";
import { getArchitectureForProject } from "../data/project-architectures";
import { answerPortfolioQuestion } from "../utils/portfolio-answers";

describe("UX Psych Design Project Integration", () => {
  it("should contain UX Psych Design in projects list with all required fields", () => {
    const uxPsych = data.projects.find((p) => p.name === "UX Psych Design");
    expect(uxPsych).toBeDefined();
    expect(uxPsych?.id).toBe("project-ux-psych-design");
    expect(uxPsych?.category).toBe("Developer Tools");
    expect(uxPsych?.codeUrl).toBe("https://github.com/priyansupattanaik/ux-psych-design");
    expect(uxPsych?.image).toBe("/project-image/ux-psych-design.jpg");
    expect(uxPsych?.technologies.length).toBeGreaterThan(0);
    expect(uxPsych?.description).toBeTruthy();
  });

  it("should index UX Psych Design properly in portfolioIndex", () => {
    const item = portfolioIndex.getById("project-ux-psych-design");
    expect(item).toBeDefined();
    expect(item?.name).toBe("UX Psych Design");

    const devTools = portfolioIndex.getByCategory("Developer Tools");
    expect(devTools.some((p) => p.id === "project-ux-psych-design")).toBe(true);

    const searchResults = portfolioIndex.searchProjects("psych");
    expect(searchResults.some((p) => p.id === "project-ux-psych-design")).toBe(true);
  });

  it("should provide architecture deep-dive spec for UX Psych Design", () => {
    const uxPsych = data.projects.find((p) => p.name === "UX Psych Design")!;
    const arch = getArchitectureForProject(uxPsych);
    expect(arch).toBeDefined();
    expect(arch.problemStatement).toBeTruthy();
    expect(arch.solutionOverview).toBeTruthy();
    expect(arch.pipelineSteps.length).toBeGreaterThanOrEqual(5);
    expect(arch.challenges.length).toBeGreaterThanOrEqual(2);
  });

  it("should answer portfolio queries about ux-psych-design", () => {
    const answer = answerPortfolioQuestion("tell me about ux psych design");
    expect(answer.content).toContain("UX Psych Design");
    expect(answer.actions?.some((a) => a.payload === "https://github.com/priyansupattanaik/ux-psych-design")).toBe(true);
  });
});
