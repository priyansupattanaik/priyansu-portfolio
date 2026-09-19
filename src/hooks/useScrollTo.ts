import { useCallback } from "react";

export const useScrollTo = () => {
  const scrollTo = useCallback((id: string) => {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      // Find the heading or eyebrow inside the section to avoid the 144px section-pad void
      const target = element.querySelector<HTMLElement>("[data-scroll-target], .section-eyebrow, .section-title, h2") ?? element;
      const headerOffset = 70; // 48px sticky navbar + 22px breathing room
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = Math.max(0, elementPosition + window.scrollY - headerOffset);

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, []);

  return scrollTo;
};
