import { IconSvg, type IconProps } from "./IconSvg";

const IconMoon = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M15.5 14.2A6.6 6.6 0 0 1 9.8 4.5 6.7 6.7 0 1 0 15.5 14.2Z" />
  </IconSvg>
);

export default IconMoon;
