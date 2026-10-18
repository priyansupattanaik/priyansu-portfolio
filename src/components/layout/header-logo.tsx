'use client';

import dynamic from 'next/dynamic';

import { PixelLogoMark } from '@/components/icons/brand-icons';

const PixelLogo3D = dynamic(() => import('@/components/PixelLogo3D'), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center">
      <PixelLogoMark className="h-full w-auto max-h-7" />
    </div>
  ),
});

interface HeaderLogoProps {
  label?: string;
}

export function HeaderLogo({ label }: HeaderLogoProps) {
  return (
    <div className="relative size-full">
      <PixelLogo3D grid={false} label={label} />
    </div>
  );
}
