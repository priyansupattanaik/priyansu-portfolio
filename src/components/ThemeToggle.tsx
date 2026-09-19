import { useEffect, useState } from "react";
import { useTheme } from "./theme-context";
import Switch from "./ui/Switch";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    if (theme === "dark") return true;
    if (theme === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)")?.matches ?? true;
  });

  useEffect(() => {
    if (theme === "system" && typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq) {
        const handler = () => setIsDark(mq.matches);
        setIsDark(mq.matches);
        mq.addEventListener?.("change", handler);
        return () => mq.removeEventListener?.("change", handler);
      }
    }
    setIsDark(theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="touch-target flex items-center justify-center rounded-full hover:bg-muted/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div className="pointer-events-none" aria-hidden="true">
        <Switch checked={isDark} />
      </div>
    </button>
  );
};

export default ThemeToggle;
