import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import data from "../data/data";
import { portfolioIndex } from "../utils/portfolioIndex";
import { getArchitectureForProject } from "../data/project-architectures";
import { answerPortfolioQuestion } from "../utils/portfolio-answers";
import Projects from "./Projects";

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

beforeEach(() => {
  window.IntersectionObserver = MockIntersectionObserver as any;
});

afterEach(() => {
  cleanup();
});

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

  it("should render UX Psych Design card in Projects DOM with image, badge, and links", () => {
    const { container } = render(<Projects />);

    // Check project title
    const heading = screen.getByRole("heading", { name: "UX Psych Design" });
    expect(heading).toBeDefined();

    // Check cover image
    const img = screen.getByAltText("UX Psych Design") as HTMLImageElement;
    expect(img).toBeDefined();
    expect(img.getAttribute("src")).toBe("/project-image/ux-psych-design.jpg");

    // Check code link specific to UX Psych Design
    const codeLink = container.querySelector(
      'a[href="https://github.com/priyansupattanaik/ux-psych-design"]'
    );
    expect(codeLink).not.toBeNull();
    expect(codeLink?.textContent).toContain("Code");

    // Check deep dive button exists
    const deepDiveBtn = screen.getByRole("button", {
      name: "View UX Psych Design architecture deep-dive",
    });
    expect(deepDiveBtn).toBeDefined();
  });

  it("should open deep-dive drawer for UX Psych Design and show 5-phase pipeline", async () => {
    render(<Projects />);

    const deepDiveBtn = screen.getByRole("button", {
      name: "View UX Psych Design architecture deep-dive",
    });
    fireEvent.click(deepDiveBtn);

    // Verify drawer opened with UX Psych Design title
    await waitFor(() => {
      const drawerTitle = screen.getByRole("heading", { name: "UX Psych Design", level: 2 });
      expect(drawerTitle).toBeDefined();
    });

    // Check overview content is visible
    expect(screen.getByText(/30 cognitive and behavioral psychology laws/i)).toBeDefined();

    // Switch to Architecture tab using exact name
    const archTab = screen.getByRole("button", { name: /^Architecture$/i });
    fireEvent.click(archTab);

    // Verify 5 pipeline steps are visible
    await waitFor(() => {
      expect(screen.getByText(/Phase 1: Discovery & Scoping/i)).toBeDefined();
      expect(screen.getByText(/Phase 2: Cognitive Flow Mapping/i)).toBeDefined();
      expect(screen.getByText(/Phase 3: Design Token System/i)).toBeDefined();
      expect(screen.getByText(/Phase 4: Component State Matrix/i)).toBeDefined();
      expect(screen.getByText(/Phase 5: Self-Review & Verification/i)).toBeDefined();
    });
  });

  it("should filter by category to Developer Tools and show UX Psych Design", () => {
    render(<Projects />);

    const devToolsBtn = screen.getByRole("button", { name: "Developer Tools" });
    fireEvent.click(devToolsBtn);

    expect(screen.getByRole("heading", { name: "UX Psych Design" })).toBeDefined();
    expect(screen.getByRole("heading", { name: "Aegis Node" })).toBeDefined();
  });

  it("should filter projects by search query 'psych'", () => {
    render(<Projects />);

    const searchInput = screen.getByLabelText("Search projects");
    fireEvent.change(searchInput, { target: { value: "psych" } });

    // UX Psych Design should be visible
    expect(screen.getByRole("heading", { name: "UX Psych Design" })).toBeDefined();
    // Filter indicator should show 1 found
    expect(screen.getByText("1 found")).toBeDefined();
  });
});

