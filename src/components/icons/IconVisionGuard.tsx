import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconVisionGuard = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M12 5.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7" />
    <Draw draw={draw} d="M12 7.6a1.4 1.4 0 1 0 0 2.8a1.4 1.4 0 1 0 0-2.8" />
    <Draw draw={draw} d="M6 17.5v3" />
    <Draw draw={draw} d="M12 16v4.5" />
    <Draw draw={draw} d="M18 18v2.5" />
    <Draw draw={draw} d="M4.5 20.5h15" />
  </IconSvg>
);

export default IconVisionGuard;
