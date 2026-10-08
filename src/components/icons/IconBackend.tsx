import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconBackend = ({ size = 20, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M4.5 4.5h15v4h-15z" />
    <Draw draw={draw} d="M4.5 10h15v4h-15z" />
    <Draw draw={draw} d="M4.5 15.5h15v4h-15z" />
    <Draw draw={draw} d="M16.5 6.5h.1" />
    <Draw draw={draw} d="M16.5 12h.1" />
    <Draw draw={draw} d="M16.5 17.5h.1" />
  </IconSvg>
);

export default IconBackend;
