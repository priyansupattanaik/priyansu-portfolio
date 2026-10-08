import { Draw, IconSvg, type IconProps } from "./IconSvg";

const IconMeteor = ({ size = 24, draw = false }: IconProps) => (
  <IconSvg size={size}>
    <Draw draw={draw} d="M16.2 5.2a3 3 0 1 0 .2 6 3 3 0 0 0-.2-6z" />
    <Draw draw={draw} d="M13.4 10.2 4.2 18.4" />
    <Draw draw={draw} d="M14.6 12.2 7.4 19.6" />
    <Draw draw={draw} d="M16.8 12.8 11.2 20.2" />
  </IconSvg>
);

export default IconMeteor;
