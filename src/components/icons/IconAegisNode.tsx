import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconAegisNode = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M12 3.5 L19 7 L12 10.5 L5 7 Z" />
    <Draw draw={draw} d="M5 7 V14.5 L12 18 V10.5" />
    <Draw draw={draw} d="M19 7 V14.5 L12 18" />
    <Draw draw={draw} d="M12 11.2 L14.2 12.2 V14.4 Q12 16.2 9.8 14.4 V12.2 Z" />
  </IconSvg>
);

export default IconAegisNode;
