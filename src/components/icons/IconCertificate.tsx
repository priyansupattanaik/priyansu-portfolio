import { IconSvg, type IconProps } from "./IconSvg";

const IconCertificate = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <circle cx="12" cy="9" r="4.25" />
    <path d="M9.2 12.6 8 20l4-1.8L16 20l-1.2-7.4" />
  </IconSvg>
);

export default IconCertificate;
