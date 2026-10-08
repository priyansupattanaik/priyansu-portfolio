import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconTools = ({ size = 20, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M14.5 4.5a2.4 2.4 0 0 0-2.2 3.4L5 15.2 7.2 17.4l7.3-7.3a2.4 2.4 0 0 0 3.2-3.2L15.8 8.8 14.2 7.2z" />
    <Draw draw={draw} d="M4.5 18.5 L7 16" />
    <Draw draw={draw} d="M4 20h5" />
  </IconSvg>
);

export default IconTools;
