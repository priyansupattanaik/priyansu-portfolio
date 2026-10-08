import { IconSvg, type IconProps } from "./IconSvg";

const IconClose = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M6 6 L18 18" />
    <path d="M18 6 L6 18" />
  </IconSvg>
);

export default IconClose;
