import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconLLM = ({ size = 20, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M3.5 6.5h7" />
    <Draw draw={draw} d="M3.5 9.5h6" />
    <Draw draw={draw} d="M3.5 12.5h7" />
    <Draw draw={draw} d="M12 9.5h4" />
    <Draw draw={draw} d="M16 7.8 L18.2 9.5 L16 11.2" />
    <Draw draw={draw} d="M19 9.5a2.2 2.2 0 1 0 .01 0" />
  </IconSvg>
);

export default IconLLM;
