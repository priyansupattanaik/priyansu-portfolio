import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconPeerDrop = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M3.5 7.2h5.2v10.2H3.5z" />
    <Draw draw={draw} d="M15.3 7.2H20.5v10.2H15.3z" />
    <Draw draw={draw} d="M5.2 9.2h1.8" />
    <Draw draw={draw} d="M17 9.2h1.8" />
    <path d="M9.2 11.4c1.2-2.4 4.4-2.4 5.6 0" strokeDasharray="1.4 1.6" />
  </IconSvg>
);

export default IconPeerDrop;
