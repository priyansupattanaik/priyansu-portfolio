import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import StackingSection from "./StackingSection";

if (!Element.prototype.animate) {
  Element.prototype.animate = () => ({
    onfinish: null,
    finish: () => {},
    cancel: () => {},
    pause: () => {},
    play: () => {},
    reverse: () => {},
  } as any);
}

afterEach(() => {
  cleanup();
});

describe("StackingSection Component", () => {
  it("renders children properly", () => {
    render(
      <StackingSection index={0} isFirst>
        <div data-testid="child-content">Hero Section Content</div>
      </StackingSection>
    );

    expect(screen.getByTestId("child-content")).toBeDefined();
    expect(screen.getByText("Hero Section Content")).toBeDefined();
  });

  it("calculates stacking z-index dynamically based on index", () => {
    const { container: c0 } = render(
      <StackingSection index={0} isFirst>
        <div>First</div>
      </StackingSection>
    );
    const { container: c3 } = render(
      <StackingSection index={3}>
        <div>Fourth</div>
      </StackingSection>
    );

    const firstEl = c0.firstElementChild as HTMLElement;
    const fourthEl = c3.firstElementChild as HTMLElement;

    expect(firstEl.style.zIndex).toBe("10");
    expect(fourthEl.style.zIndex).toBe("13");
  });

  it("applies card-stacking styling to subsequent sections but not the first section", () => {
    const { container: firstContainer } = render(
      <StackingSection index={0} isFirst>
        <div>First Section</div>
      </StackingSection>
    );

    const { container: subsequentContainer } = render(
      <StackingSection index={1}>
        <div>Subsequent Section</div>
      </StackingSection>
    );

    const firstWrapper = firstContainer.firstElementChild as HTMLElement;
    const subWrapper = subsequentContainer.firstElementChild as HTMLElement;

    expect(firstWrapper.className).not.toContain("rounded-t-[32px]");
    expect(subWrapper.className).toContain("rounded-t-[32px]");
    expect(subWrapper.className).toContain("border-t");
  });

  it("forwards the DOM id attribute if provided", () => {
    const { container } = render(
      <StackingSection index={2} id="custom-section-id">
        <div>Custom Id Section</div>
      </StackingSection>
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.id).toBe("custom-section-id");
  });

  it("applies sticky positioning and top style to the container", () => {
    const { container } = render(
      <StackingSection index={1}>
        <div>Sticky Section</div>
      </StackingSection>
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.position).toBe("sticky");
    expect(wrapper.style.top).toBe("0px");
  });

  it("renders specular sheen lines on non-first sections", () => {
    const { container: firstContainer } = render(
      <StackingSection index={0} isFirst>
        <div>First Section</div>
      </StackingSection>
    );

    const { container: subsequentContainer } = render(
      <StackingSection index={2}>
        <div>Subsequent Section</div>
      </StackingSection>
    );

    expect(firstContainer.querySelector(".bg-gradient-to-r")).toBeNull();
    expect(subsequentContainer.querySelector(".bg-gradient-to-r")).not.toBeNull();
  });
});
