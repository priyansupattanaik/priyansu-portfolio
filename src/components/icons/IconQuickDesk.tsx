import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconQuickDesk = ({ size = 24, draw = false, strokeWidth = 1.5 }: IconProps) => (
  <IconSvg size={size} strokeWidth={strokeWidth}>
    <Draw draw={draw} d="M5 7.5h10.5v3.2a1.4 1.4 0 0 0 0 2.6v3.2H5v-3.2a1.4 1.4 0 0 0 0-2.6z" />
    <Draw draw={draw} d="M15.5 12H18" />
    <Draw draw={draw} d="M18 9.5h3.2v4.2H19.4L18 15.2" />
  </IconSvg>
);

export default IconQuickDesk;
