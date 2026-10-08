import { IconSvg, type IconProps } from "./IconSvg";

const IconCheck = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M6 12.5 L10 16.5 L18 7.5" />
  </IconSvg>
);

export default IconCheck;
