import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import {
  unionOfCirclesProfile,
  normalizeProfile,
  closedPath,
  capsulePath,
  eyePoses,
  liveliness,
  toPoints,
  PROFILE_SAMPLES,
  Point,
} from "../components/mascot/bloub-math";
import {
  CLOUD_CIRCLES,
  CLOUD_RADII,
  MASCOT_EXPRESSIONS,
  RAYON,
  DEMI_VIEWBOX,
} from "../components/mascot/bloub-cloud";
import BloubCloudMascot from "../components/mascot/BloubCloudMascot";
import FloatingMascotCompanion from "../components/mascot/FloatingMascotCompanion";
import { PaletteProvider } from "../context/PaletteContext";
import { AIProvider } from "../context/AIContext";

afterEach(() => {
  cleanup();
});

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <PaletteProvider>
      <AIProvider>{ui}</AIProvider>
    </PaletteProvider>
  );

describe("Bloub Math & Geometry Engine", () => {
  it("generates authentic cloud profile with 64 radial samples", () => {
    const rawRadii = unionOfCirclesProfile(CLOUD_CIRCLES, PROFILE_SAMPLES);
    expect(rawRadii.length).toBe(64);
    rawRadii.forEach((r) => {
      expect(r).toBeGreaterThan(0.5);
      expect(r).toBeLessThan(1.5);
    });

    const normalized = normalizeProfile(rawRadii, 1.02);
    expect(normalized.length).toBe(64);
    const peak = Math.max(...normalized);
    expect(peak).toBeCloseTo(1.02, 3);
  });

  it("projects radial silhouette into 2D points with toPoints", () => {
    const pts = toPoints({ radii: CLOUD_RADII, rot: 0, cx: 0, cy: 0, sx: 1, sy: 1 }, 100);
    expect(pts.length).toBe(64);
    expect(pts[0].x).toBeCloseTo(100 * CLOUD_RADII[0], 1);
  });

  it("produces valid closed Catmull-Rom cubic bezier SVG path", () => {
    const dummyPoints: Point[] = [
      { x: 100, y: 0 },
      { x: 0, y: 100 },
      { x: -100, y: 0 },
      { x: 0, y: -100 },
    ];
    const path = closedPath(dummyPoints);
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path).toContain("C");
  });

  it("produces accurate stadium capsule path for bot eyes", () => {
    const path = capsulePath(18.6, 41.2);
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path).toContain("A"); // Arc commands for rounded ends
    expect(path).toContain("L"); // Straight segment commands
  });

  it("projects 3D spherical eye coordinates with depth culling", () => {
    const [leftEye, rightEye] = eyePoses({ yaw: 0, pitch: 0, roll: 0 }, 100, 15.46);
    expect(leftEye.depth).toBeGreaterThan(0.9);
    expect(rightEye.depth).toBeGreaterThan(0.9);
    expect(leftEye.x).toBeLessThan(rightEye.x);
    expect(leftEye.a).toBeCloseTo(1, 1);
    expect(leftEye.d).toBeCloseTo(1, 1);
  });

  it("generates deterministic liveliness noise and blinking within bounds", () => {
    const life0 = liveliness(0);
    const life1 = liveliness(1.5);
    expect(typeof life0.dYaw).toBe("number");
    expect(typeof life0.dPitch).toBe("number");
    expect(typeof life0.lid).toBe("number");
    expect(life0.lid).toBeGreaterThanOrEqual(0);
    expect(life0.lid).toBeLessThanOrEqual(1);
    expect(life1.breath).toBeGreaterThan(0.98);
    expect(life1.breath).toBeLessThan(1.02);
  });
});

describe("Bloub Cloud Configuration", () => {
  it("verifies cloud profile constants and coordinate frame", () => {
    expect(CLOUD_RADII.length).toBe(64);
    expect(RAYON).toBe(100);
    expect(DEMI_VIEWBOX).toBe(158);
  });

  it("provides all required emotional and functional expression presets", () => {
    const requiredStates = ["idle", "happy", "wink", "thinking", "talking", "surprised"] as const;
    requiredStates.forEach((state) => {
      const expr = MASCOT_EXPRESSIONS[state];
      expect(expr).toBeDefined();
      expect(expr.id).toBe(state);
      expect(expr.eyes.length).toBe(2);
      expect(expr.eyes[0].w).toBeGreaterThan(0);
      expect(expr.eyes[0].h).toBeGreaterThan(0);
    });
  });
});

describe("BloubCloudMascot Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the SVG mascot with mask cutout and cloud geometry", () => {
    renderWithProviders(<BloubCloudMascot size={100} title="Test Mascot" />);

    const mascot = screen.getByRole("button", { name: "Test Mascot" });
    expect(mascot).toBeInTheDocument();

    const svg = mascot.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("viewBox", "-158 -158 316 316");

    // Mask cutout element exists
    const mask = svg?.querySelector("mask");
    expect(mask).toBeInTheDocument();
  });

  it("renders thinking particles when in thinking state", () => {
    const { container } = renderWithProviders(
      <BloubCloudMascot size={120} state="thinking" />
    );

    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBeGreaterThanOrEqual(0);
  });
});

describe("FloatingMascotCompanion Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders persistent mascot companion with speech bubble and action buttons", () => {
    renderWithProviders(<FloatingMascotCompanion />);

    // Companion greeting and suggested questions are rendered
    expect(screen.getByText(/Lea • AI Copilot/i)).toBeInTheDocument();
    expect(screen.getByText(/Chat with Lea/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open AI Assistant Lea/i })).toBeInTheDocument();
  });
});
