import { IconSvg, type IconProps } from "./IconSvg";

const IconMail = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M4 7h16v10H4z" />
    <path d="M4 7l8 6 8-6" />
  </IconSvg>
);

export default IconMail;
