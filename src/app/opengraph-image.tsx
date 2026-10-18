import { ImageResponse } from 'next/og';

import { designTokens } from '@/config/design-tokens';
import { siteConfig } from '@/content/site';

const WIDTH_PX = 1200;
const HEIGHT_PX = 630;
const PADDING_PX = 64;
const FRAME_INSET_PX = 32;
const NAME_SIZE_PX = 72;
const ROLE_SIZE_PX = 28;
const HOST_SIZE_PX = 24;
const NAME_TRACKING = '-0.03em';
const STACK_GAP_PX = 16;
const BORDER_WIDTH_PX = 1;
const NAME_WEIGHT = 500;

export const alt = siteConfig.title;
export const size = { width: WIDTH_PX, height: HEIGHT_PX };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const host = new URL(siteConfig.url).host;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: designTokens.dark.background,
          color: designTokens.dark.foreground,
          padding: PADDING_PX,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            flexGrow: 1,
            border: `${BORDER_WIDTH_PX}px solid ${designTokens.dark.line}`,
            padding: FRAME_INSET_PX,
          }}
        >
          <div style={{ fontSize: NAME_SIZE_PX, letterSpacing: NAME_TRACKING, fontWeight: NAME_WEIGHT }}>
            {siteConfig.name}
          </div>
          <div
            style={{
              marginTop: STACK_GAP_PX,
              fontSize: ROLE_SIZE_PX,
              color: designTokens.dark.muted,
              fontFamily: 'monospace',
            }}
          >
            {siteConfig.role}
          </div>
        </div>
        <div
          style={{
            marginTop: STACK_GAP_PX,
            fontSize: HOST_SIZE_PX,
            color: designTokens.dark.muted,
            fontFamily: 'monospace',
          }}
        >
          {host}
        </div>
      </div>
    ),
    { ...size },
  );
}
