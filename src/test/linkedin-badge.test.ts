import { describe, expect, it } from "vitest";
import { getLinkedInVanity } from "../components/LinkedInBadge";
import data from "../data/data";
import { mergePortfolioContent } from "../lib/content";

describe("linkedin badge", () => {
  it("extracts vanity from public profile urls", () => {
    expect(getLinkedInVanity("https://linkedin.com/in/priyansupattanaik")).toBe(
      "priyansupattanaik",
    );
    expect(
      getLinkedInVanity("https://www.linkedin.com/in/priyansupattanaik?trk=profile-badge"),
    ).toBe("priyansupattanaik");
    expect(getLinkedInVanity("not a url")).toBe("");
    expect(getLinkedInVanity(undefined)).toBe("");
  });

  it("defaults to the portfolio linkedin vanity and validates overrides", () => {
    const merged = mergePortfolioContent(data, {});
    expect(merged.linkedinBadge.vanity).toBe("priyansupattanaik");
    expect(merged.linkedinBadge.showBadge).toBe(true);

    const bad = mergePortfolioContent(data, {
      linkedinBadge: { vanity: "!!!", size: "huge", theme: "neon", showBadge: false } as never,
    });
    expect(bad.linkedinBadge.vanity).toBe("priyansupattanaik");
    expect(bad.linkedinBadge.size).toBe("medium");
    expect(bad.linkedinBadge.showBadge).toBe(false);
  });
});
