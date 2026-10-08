import { IconSvg, type IconProps } from "./IconSvg";

const IconMonogram = ({ size = 24 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M4.5 20V4h3.6a3.4 3.4 0 0 1 0 6.8H4.5" />
    <path d="M13.5 20V4h3.6a3.4 3.4 0 0 1 0 6.8H13.5" />
  </IconSvg>
);

export default IconMonogram;
