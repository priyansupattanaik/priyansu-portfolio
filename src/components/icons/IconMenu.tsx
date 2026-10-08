import { IconSvg, type IconProps } from "./IconSvg";

const IconMenu = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M4 8h16" />
    <path d="M4 16h10" />
  </IconSvg>
);

export default IconMenu;
