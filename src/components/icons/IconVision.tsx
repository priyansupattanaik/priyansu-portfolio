import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconVision = ({ size = 20, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M4 7V4.5h2.5" />
    <Draw draw={draw} d="M17.5 4.5H20V7" />
    <Draw draw={draw} d="M20 17v2.5h-2.5" />
    <Draw draw={draw} d="M6.5 19.5H4V17" />
    <Draw draw={draw} d="M8 12c.6-1.6 2-2.6 4-2.6s3.4 1 4 2.6c-.6 1.6-2 2.6-4 2.6s-3.4-1-4-2.6z" />
    <Draw draw={draw} d="M12 11.1a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8" />
  </IconSvg>
);

export default IconVision;
