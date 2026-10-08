import type { ReactNode } from 'react';
import './Tooltip.css';

type Props = {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  children: ReactNode;
};

export default function Tooltip({ text, position = 'top', className = '', children }: Props) {
  return (
    <span className={`tooltip-wrapper ${className}`.trim()}>
      {children}
      <span className={`tooltip-bubble tooltip-${position}`} role="tooltip">
        {text}
      </span>
    </span>
  );
}
