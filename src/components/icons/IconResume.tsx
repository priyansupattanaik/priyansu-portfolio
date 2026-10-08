import { IconSvg, type IconProps } from "./IconSvg";

const IconResume = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M7 3.5h7l4 4V20.5H7z" />
    <path d="M14 3.5V8h4" />
    <path d="M12 11v6" />
    <path d="M9.5 14.5 L12 17 L14.5 14.5" />
  </IconSvg>
);

export default IconResume;
