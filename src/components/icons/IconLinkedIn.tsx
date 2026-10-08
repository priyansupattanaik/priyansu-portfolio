import { IconSvg, type IconProps } from "./IconSvg";

const IconLinkedIn = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
    <path d="M8 11v5" />
    <path d="M8 8h.01" />
    <path d="M12 16v-3.2c0-1.2.8-2 1.9-2 1.1 0 1.8.8 1.8 2V16" />
  </IconSvg>
);

export default IconLinkedIn;
