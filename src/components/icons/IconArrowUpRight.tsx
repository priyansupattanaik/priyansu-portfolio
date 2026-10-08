import { IconSvg, type IconProps } from "./IconSvg";

const IconArrowUpRight = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M7 17 L17 7" />
    <path d="M9 7h8v8" />
  </IconSvg>
);

export default IconArrowUpRight;
