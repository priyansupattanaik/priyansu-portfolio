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
          title: "Introduction to Generative AI",
          issuer: "Google Cloud",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    expect(iframe).toBeDefined();
    expect(iframe?.getAttribute("srcdoc")).toContain("Introduction to Generative AI");
    expect(iframe?.getAttribute("srcdoc")).toContain("Google Cloud");
  });

  it("does NOT change srcDoc when certificateData updates (prevents iframe reloads)", () => {
    const { container, rerender } = render(
      <ThreeDPaper
        variant="certificate"
        certificateData={{
          id: "cert-001",
          title: "Introduction to Generative AI",
          issuer: "Google Cloud",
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
          title: "AWS Certified Machine Learning",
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
          title: "Introduction to Generative AI",
          issuer: "Google Cloud",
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
      title: "TensorFlow Developer Certificate",
      issuer: "DeepLearning.AI",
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
          id: "cert-015",
          title: "Introduction to Generative AI",
          issuer: "Google Cloud",
          imageUrl: "/certifications/rendered/Gen_AI_Google_Cloud_2024.webp",
        }}
      />
    );

    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("srcdoc")).toContain("/certifications/rendered/Gen_AI_Google_Cloud_2024.webp");
  });
});
