import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconFrontend = ({ size = 20, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M4 5h16v14H4z" />
    <Draw draw={draw} d="M4 9h16" />
    <Draw draw={draw} d="M7 7h.1" />
    <Draw draw={draw} d="M12 12.5l.2 5.2 2-2.2 2.4 2.2" />
  </IconSvg>
);

export default IconFrontend;
