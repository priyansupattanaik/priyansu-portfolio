import { IconSvg, type IconProps } from "./IconSvg";

const IconArrowRight = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M4 12h15" />
    <path d="M13 6.5 L18.5 12 L13 17.5" />
  </IconSvg>
);

export default IconArrowRight;
