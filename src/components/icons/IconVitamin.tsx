import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconVitamin = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M8.2 7.2a4.2 4.2 0 0 1 6-1.2l4.8 4.8a4.2 4.2 0 0 1-1.2 6.6 4.2 4.2 0 0 1-6 1.2l-4.8-4.8a4.2 4.2 0 0 1 1.2-6.6z" />
    <Draw draw={draw} d="M9.4 10.2 14.6 15.4" />
    <Draw draw={draw} d="M16.2 5.2c1.4-.8 2.6.2 2.2 1.6-.6.4-1.8.5-2.4-.1.2-.6.1-1.2.2-1.5z" />
    <Draw draw={draw} d="M16.6 6.2c.7.5 1.5.6 2.2.2" />
  </IconSvg>
);

export default IconVitamin;
