import { useTheme } from "./theme-provider";
import Switch from "./ui/Switch";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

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
        <Switch checked={isDark} onChange={toggleTheme} />
      </div>
    </button>
  );
};

export default ThemeToggle;
