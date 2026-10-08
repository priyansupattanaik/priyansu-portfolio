import { IconSvg, type IconProps } from "./IconSvg";

const IconSun = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <circle cx="12" cy="12" r="3.25" />
    <path d="M12 3.5v1.75M12 18.75V20.5M3.5 12h1.75M18.75 12H20.5M5.8 5.8l1.2 1.2M17 17l1.2 1.2M18.2 5.8 17 7M7 17l-1.2 1.2" />
  </IconSvg>
);

export default IconSun;
