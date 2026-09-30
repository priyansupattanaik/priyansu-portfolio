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
  it("renders certifications section with featured stage and grid cards", () => {
    render(<Certifications />);

    expect(screen.getByRole("heading", { name: "Certifications", level: 2 })).toBeDefined();
    expect(screen.getByText(/Featured 3D Credential/i)).toBeDefined();

    // Check that certificates from defaultData are rendered in the grid
    const firstCert = defaultData.certifications[0];
    expect(screen.getAllByText(firstCert.title).length).toBeGreaterThanOrEqual(1);
  });

  it("opens CertificateModal when a certificate card is clicked", () => {
    render(<Certifications />);

    // Click on the first certificate card
    const firstCert = defaultData.certifications[0];
    const card = screen.getByLabelText(`Inspect ${firstCert.title} in 3D modal`);
    fireEvent.click(card);

    // Modal dialog should now be present in the document
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByLabelText(/Close certificate modal/i)).toBeDefined();
  });

  it("switches featured certificate on the stage via prev/next buttons", () => {
    render(<Certifications />);

    const nextBtn = screen.getByTitle(/Next certificate/i);
    fireEvent.click(nextBtn);

    // After clicking next, the stage indicator updates to "2 / 19"
    expect(screen.getByText("2")).toBeDefined();
  });
});
