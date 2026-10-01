import { describe, expect, it } from "vitest";
import { cellSizeThatFits, contributionCellLayout } from "./github-activity";

const YEAR_WEEKS = 53;

describe("contributionCellLayout", () => {
  it("keeps the preferred size when the year already fits", () => {
    expect(cellSizeThatFits(800, YEAR_WEEKS, 11)).toBe(11);
    expect(contributionCellLayout(800, YEAR_WEEKS, 11)).toEqual({
      cellSize: 11,
      scroll: false,
    });
  });

  it("keeps readable squares and scrolls the full year on a phone", () => {
    expect(contributionCellLayout(326, YEAR_WEEKS, 11)).toEqual({
      cellSize: 11,
      scroll: true,
    });
  });
});
