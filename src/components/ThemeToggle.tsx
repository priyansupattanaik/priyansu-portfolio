import { useTheme } from "./theme-provider";
import Switch from "./ui/Switch";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="flex items-center">
       <Switch checked={theme === "dark"} onChange={toggleTheme} />
    </div>
  );
};

export default ThemeToggle;
