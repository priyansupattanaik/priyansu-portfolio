import { afterEach, describe, expect, it } from "vitest";
import { pickActiveSection } from "./activeSection";

const IDS = ["home", "about", "projects", "contact"] as const;

function mount(tops: number[]) {
  document.body.innerHTML = "";
  IDS.forEach((id, index) => {
    const el = document.createElement("section");
    el.id = id;
    const top = tops[index];
    el.getBoundingClientRect = () =>
      ({
        top,
        left: 0,
        right: 0,
        bottom: top + 400,
        width: 800,
        height: 400,
        x: 0,
        y: top,
        toJSON() {
          return {};
        },
      }) as DOMRect;
    document.body.appendChild(el);
  });
}

describe("pickActiveSection", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 4000,
      configurable: true,
    });
  });

  it("selects the furthest section that has crossed the marker while scrolling down", () => {
    Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
    mount([ -900, -200, 40, 800 ]);
    expect(pickActiveSection(IDS)).toBe("projects");
  });

  it("returns to the earlier section when scrolling up past the marker", () => {
    Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
    mount([ -900, 20, 700, 1400 ]);
    expect(pickActiveSection(IDS)).toBe("about");
  });

  it("selects contact only at the real end of the page", () => {
    Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
    Object.defineProperty(window, "scrollY", { value: 200, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 5000,
      configurable: true,
    });
    mount([ -2000, -1200, -400, 500 ]);
    expect(pickActiveSection(IDS)).toBe("projects");

    Object.defineProperty(window, "scrollY", { value: 4100, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 5000,
      configurable: true,
    });
    expect(pickActiveSection(IDS)).toBe("contact");
  });
});
