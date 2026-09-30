import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import CertificateModal from "./CertificateModal";
import type { Certification } from "../data/data";

afterEach(() => {
  cleanup();
});

// Mock ThreeDPaper to avoid running WebGL/iframe in jsdom
vi.mock("@designcodeio/threeui", () => ({
  ThreeDPaper: vi.fn(({ certificateData }) => (
    <div data-testid="mock-three-d-paper" data-title={certificateData?.title} data-issuer={certificateData?.issuer}>
      3D Paper: {certificateData?.title}
    </div>
  )),
}));

const mockCerts: Certification[] = [
  {
    id: "cert-001",
    title: "Introduction to Generative AI",
    issuer: "Google Cloud",
    date: "2024-04-20",
    verificationUrl: "https://coursera.org/verify/F7129BV6YL5S",
  },
  {
    id: "cert-002",
    title: "Full Stack Developer Internship",
    issuer: "Indoplus Pvt. Ltd.",
    date: "2025-04-02",
    verificationUrl: "",
  },
];

describe("CertificateModal", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <CertificateModal
        isOpen={false}
        onClose={vi.fn()}
        certificates={mockCerts}
        initialCertificateId="cert-001"
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders when isOpen is true with the initial certificate", () => {
    render(
      <CertificateModal
        isOpen={true}
        onClose={vi.fn()}
        certificates={mockCerts}
        initialCertificateId="cert-001"
        recipientName="Priyansu Pattanaik"
      />
    );

    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getAllByText("Introduction to Generative AI").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Google Cloud")).toBeDefined();
    expect(screen.getByTestId("mock-three-d-paper")).toBeDefined();
  });

  it("navigates to next and previous certificates", () => {
    render(
      <CertificateModal
        isOpen={true}
        onClose={vi.fn()}
        certificates={mockCerts}
        initialCertificateId="cert-001"
      />
    );

    // Initial is cert-001
    expect(screen.getAllByText("Introduction to Generative AI").length).toBeGreaterThanOrEqual(1);

    // Click Next
    const nextBtn = screen.getByTitle(/Next/i);
    fireEvent.click(nextBtn);

    // Now cert-002 is active
    expect(screen.getAllByText("Full Stack Developer Internship").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Indoplus Pvt. Ltd.")).toBeDefined();

    // Click Prev
    const prevBtn = screen.getByTitle(/Previous/i);
    fireEvent.click(prevBtn);

    // Back to cert-001
    expect(screen.getAllByText("Introduction to Generative AI").length).toBeGreaterThanOrEqual(1);
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(
      <CertificateModal
        isOpen={true}
        onClose={onClose}
        certificates={mockCerts}
        initialCertificateId="cert-001"
      />
    );

    const closeBtn = screen.getByLabelText(/Close certificate modal/i);
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
