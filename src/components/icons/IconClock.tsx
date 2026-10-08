import { IconSvg, type IconProps } from "./IconSvg";

const IconClock = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5V12l3 2" />
  </IconSvg>
);

export default IconClock;
