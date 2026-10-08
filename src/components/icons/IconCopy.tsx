import { IconSvg, type IconProps } from "./IconSvg";

const IconCopy = ({ size = 20 }: IconProps) => (
  <IconSvg size={size}>
    <path d="M9 8h9v11H9z" />
    <path d="M6 16V5h8l3 3" />
  </IconSvg>
);

export default IconCopy;
