import { useEffect, useState } from "react";
import Switch from "./ui/Switch";

const ThemeToggle = () => {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="flex items-center">
       <Switch checked={theme === "dark"} onChange={toggleTheme} />
    </div>
  );
};

export default ThemeToggle;
