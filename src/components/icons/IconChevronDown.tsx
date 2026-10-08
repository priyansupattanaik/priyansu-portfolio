import { IconSvg, type IconProps } from "./IconSvg";

const IconChevronDown = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M6 9.5 L12 15 L18 9.5" />
  </IconSvg>
);

export default IconChevronDown;
