import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconPromptLab = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M9 7 L4.5 12 L9 17" />
    <Draw draw={draw} d="M15 7 L19.5 12 L15 17" />
    <Draw draw={draw} d="M10.2 12h.1" />
    <Draw draw={draw} d="M12 12h.1" />
    <Draw draw={draw} d="M13.8 12h.1" />
  </IconSvg>
);

export default IconPromptLab;
