import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconResumeScanner = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M6 3.5h8.2L18 7.2V20.5H6z" />
    <Draw draw={draw} d="M14 3.5v4h4" />
    <Draw draw={draw} d="M8.2 11h5" />
    <Draw draw={draw} d="M8.2 14h3.2" />
    <Draw draw={draw} d="M15.2 14.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z" />
    <Draw draw={draw} d="M17 18.2 19.6 20.8" />
  </IconSvg>
);

export default IconResumeScanner;
