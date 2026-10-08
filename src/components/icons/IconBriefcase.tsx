import { IconSvg, type IconProps } from "./IconSvg";

const IconBriefcase = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M4 8.5h16v9.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18Z" />
    <path d="M9 8.5V6.8A1.8 1.8 0 0 1 10.8 5h2.4A1.8 1.8 0 0 1 15 6.8v1.7" />
    <path d="M4 13h16" />
  </IconSvg>
);

export default IconBriefcase;
