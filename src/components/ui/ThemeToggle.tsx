import IconMoon from "../icons/IconMoon";
import IconSun from "../icons/IconSun";
import { useTheme } from "../../hooks/useTheme";
import IconButton from "./IconButton";

export default function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <IconButton
      label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={(event) => {
        const rect = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
        toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
    >
      {dark ? <IconSun size={16} /> : <IconMoon size={16} />}
    </IconButton>
  );
}
