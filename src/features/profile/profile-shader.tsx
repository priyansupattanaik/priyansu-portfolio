'use client';

import { MeshGradient } from '@paper-design/shaders-react';
import { useEffect, useRef, useState } from 'react';

import { designTokens } from '@/config/design-tokens';
import { useTheme } from '@/hooks/use-theme';

const SHADER_DISTORTION = 0.25;
const SHADER_SWIRL = 0.15;
const SHADER_SPEED = 0.12;
const SHADER_GRAIN = 0;
const SHADER_MIN_PIXEL_RATIO = 1;
const SHADER_MAX_EDGE_PX = 1536;
const SHADER_MAX_HEIGHT_PX = 320;
const SHADER_MAX_PIXEL_COUNT = SHADER_MAX_EDGE_PX * SHADER_MAX_HEIGHT_PX;

export function ProfileShader() {
  const isDark = useTheme();
  const bandRef = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsOnScreen(entry?.isIntersecting ?? false);
    });
    observer.observe(band);

    function handleVisibility(): void {
      setIsDocumentHidden(document.hidden);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    const frame = requestAnimationFrame(() => setIsReady(true));

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelAnimationFrame(frame);
    };
  }, []);

  const colors = isDark ? designTokens.dark.cover : designTokens.light.cover;
  const speed = isOnScreen && !isDocumentHidden ? SHADER_SPEED : SHADER_GRAIN;

  return (
    <div ref={bandRef} className="absolute inset-0" aria-hidden>
      <MeshGradient
        className="cover-shader absolute inset-0"
        data-ready={isReady ? '' : undefined}
        role="presentation"
        colors={[...colors]}
        distortion={SHADER_DISTORTION}
        swirl={SHADER_SWIRL}
        speed={speed}
        grainMixer={SHADER_GRAIN}
        grainOverlay={SHADER_GRAIN}
        minPixelRatio={SHADER_MIN_PIXEL_RATIO}
        maxPixelCount={SHADER_MAX_PIXEL_COUNT}
      />
    </div>
  );
}
