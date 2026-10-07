import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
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

describe("Certifications Component", () => {
  it("renders plain 2-column list of certifications without 3D stage", () => {
    render(<Certifications />);

    expect(screen.getByRole("heading", { name: "Certifications.", level: 2 })).toBeDefined();
    expect(screen.queryByTestId("mock-three-d-paper")).toBeNull();
    expect(screen.queryByTitle(/Next certificate/i)).toBeNull();

    const firstCert = defaultData.certifications[0];
    expect(screen.getByText(firstCert.title)).toBeDefined();
    expect(screen.getAllByText(firstCert.issuer).length).toBeGreaterThanOrEqual(1);
  });
});
