import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconCareerCopilot = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M7 3.5h6.5L18 8V20.5H7z" />
    <Draw draw={draw} d="M13.5 3.5V8H18" />
    <Draw draw={draw} d="M12 11.2 L13.4 15.6 L12 14.6 L10.6 15.6 Z" />
    <Draw draw={draw} d="M12 10.2v1" />
  </IconSvg>
);

export default IconCareerCopilot;
