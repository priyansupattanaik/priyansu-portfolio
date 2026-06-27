import { useTheme } from "./theme-provider";
import Switch from "./ui/Switch";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <button
      onClick={toggleTheme}
      className="touch-target flex items-center justify-center rounded-full hover:bg-muted/50 transition-colors cursor-pointer focus:outline-none"
      aria-label="Toggle theme"
    >
      <div className="pointer-events-none">
        <Switch checked={theme === "dark"} onChange={() => {}} />
      </div>
    </button>
  );
};

export default ThemeToggle;
