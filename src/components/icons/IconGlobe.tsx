import { IconSvg, type IconProps } from "./IconSvg";

const IconGlobe = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <circle cx="12" cy="12" r="8" />
    <path d="M4 12h16" />
    <path d="M12 4c2.2 2.3 3.3 5 3.3 8s-1.1 5.7-3.3 8c-2.2-2.3-3.3-5-3.3-8s1.1-5.7 3.3-8Z" />
  </IconSvg>
);

export default IconGlobe;
