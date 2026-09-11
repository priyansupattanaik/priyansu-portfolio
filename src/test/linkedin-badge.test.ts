import { describe, expect, it } from "vitest";
import { getLinkedInVanity } from "../components/LinkedInBadge";
import data from "../data/data";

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

  it("reads badge config from bundled portfolio data", () => {
    const badge = (data as { linkedinBadge?: { vanity?: string; showBadge?: boolean } })
      .linkedinBadge;
    expect(badge?.vanity).toBe("priyansupattanaik");
    expect(badge?.showBadge).toBe(true);
  });
});
