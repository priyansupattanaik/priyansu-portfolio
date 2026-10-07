import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { ThreeDPaper } from "./ThreeDPaper";

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
window.IntersectionObserver = MockIntersectionObserver as any;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ThreeDPaper Component", () => {
  it("renders iframe with initial certificate injection in srcDoc", () => {
    const { container } = render(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-001",
          title: "The Complete Full-Stack Web Development Bootcamp",
          issuer: "Udemy",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    expect(iframe).toBeDefined();
    expect(iframe?.getAttribute("srcdoc")).toContain("The Complete Full-Stack Web Development Bootcamp");
    expect(iframe?.getAttribute("srcdoc")).toContain("Udemy");
  });

  it("does NOT change srcDoc when certificateData updates (prevents iframe reloads)", () => {
    const { container, rerender } = render(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-001",
          title: "The Complete Full-Stack Web Development Bootcamp",
          issuer: "Udemy",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    const initialSrcDoc = iframe?.getAttribute("srcdoc");

    // Re-render with a different certificate
    rerender(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-002",
          title: "AWS Certified Cloud Practitioner",
          issuer: "Amazon Web Services",
        }}
      />
    );

    // srcDoc MUST remain identical to prevent browser tearing down the iframe document
    expect(iframe?.getAttribute("srcdoc")).toBe(initialSrcDoc);
  });

  it("sends SET_CERTIFICATE postMessage when certificateData updates", () => {
    const postMessageSpy = vi.fn();

    const { container, rerender } = render(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-001",
          title: "The Complete Full-Stack Web Development Bootcamp",
          issuer: "Udemy",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    if (iframe) {
      Object.defineProperty(iframe, "contentWindow", {
        value: { postMessage: postMessageSpy },
        configurable: true,
      });
    }

    // Trigger update
    const newCert = {
      id: "cert-002",
      title: "Full Stack Developer Internship",
      issuer: "Indoplus Pvt. Ltd.",
    };

    rerender(
      <ThreeDPaper
        variant="certificate"
        certificateData={newCert}
      />
    );

    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: "SET_CERTIFICATE", certificate: newCert },
      "*"
    );
  });

  it("injects imageUrl into srcdoc when variant is certificate", () => {
    const { container } = render(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-011",
          title: "The Complete Full-Stack Web Development Bootcamp",
          issuer: "Udemy",
          imageUrl: "/certifications/rendered/Full_Stack_WebDev_Udemy_2025.webp",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("srcdoc")).toContain("/certifications/rendered/Full_Stack_WebDev_Udemy_2025.webp");
  });
});
