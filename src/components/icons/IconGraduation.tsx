import { IconSvg, type IconProps } from "./IconSvg";

const IconGraduation = ({ size = 16 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M3 10 L12 6 L21 10 L12 14 Z" />
    <path d="M7 12.2V16c1.6 1.4 3.2 2 5 2s3.4-.6 5-2v-3.8" />
    <path d="M21 10v5" />
  </IconSvg>
);

export default IconGraduation;
