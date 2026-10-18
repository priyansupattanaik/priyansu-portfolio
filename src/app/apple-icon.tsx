import { ImageResponse } from 'next/og';

import { GlyphMark } from '@/components/icons/brand-icons';

const APPLE_ICON_SIZE_PX = 180;
const GLYPH_SIZE_PX = 96;

export const size = { width: APPLE_ICON_SIZE_PX, height: APPLE_ICON_SIZE_PX };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(<GlyphMark fontSize={GLYPH_SIZE_PX} />, { ...size });
}
