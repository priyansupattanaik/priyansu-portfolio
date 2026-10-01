import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Certifications from "./Certifications";
import defaultData from "../data/data";

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
window.IntersectionObserver = MockIntersectionObserver as any;

afterEach(() => {
  cleanup();
});

// Mock usePortfolio hook
vi.mock("../hooks/usePortfolio", () => ({
  usePortfolio: () => ({
    data: defaultData,
    loading: false,
    error: null,
  }),
}));

// Mock ThreeDPaper
vi.mock("@designcodeio/threeui", () => ({
  ThreeDPaper: vi.fn(({ certificateData }) => (
    <div data-testid="mock-three-d-paper">
      3D Paper: {certificateData?.title}
    </div>
  )),
}));

describe("Certifications Component", () => {
  it("renders the floating certificate stage without the card grid", () => {
    render(<Certifications />);

    expect(screen.getByRole("heading", { name: "Certifications", level: 2 })).toBeDefined();
    expect(screen.queryByText(/real proportions/i)).toBeNull();
    expect(screen.queryByText(/floating in the paper view/i)).toBeNull();
    expect(screen.queryByText(/Floating certificate/i)).toBeNull();
    expect(screen.queryByText(/All Credentials/i)).toBeNull();
    expect(screen.queryByText(/View PDF/i)).toBeNull();
    expect(screen.queryByText(/^Verified$/i)).toBeNull();

    const firstCert = defaultData.certifications[0];
    expect(screen.getAllByText(firstCert.title).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("switches featured certificate on the stage via prev/next buttons", () => {
    render(<Certifications />);

    const nextBtn = screen.getByTitle(/Next certificate/i);
    fireEvent.click(nextBtn);

    // After clicking next, the stage indicator updates to "2 / 19"
    expect(screen.getByText("2")).toBeDefined();
  });
});
