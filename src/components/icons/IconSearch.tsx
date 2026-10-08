import { IconSvg, type IconProps } from "./IconSvg";

const IconSearch = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <circle cx="11" cy="11" r="6.25" />
    <path d="M15.5 15.5 L20 20" />
  </IconSvg>
);

export default IconSearch;
