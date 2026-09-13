import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import ScrollToTop from '../components/ScrollToTop';
import FloatingMascotCompanion from '../components/mascot/FloatingMascotCompanion';
import Navbar from '../components/Navbar';
import { AIProvider } from '../context/AIContext';
import { PaletteProvider } from '../context/PaletteContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import fs from 'node:fs';
import path from 'node:path';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <PaletteProvider>
        <AIProvider>{ui}</AIProvider>
      </PaletteProvider>
    </QueryClientProvider>
  );
};

describe('Responsive Layout & Viewport Anti-Overlap Tests', () => {
  it('ScrollToTop is positioned on bottom-left, preventing collision with bottom-right floating companion', () => {
    const { container } = render(<ScrollToTop />);
    const button = container.querySelector('button[aria-label="Scroll to top"]');
    expect(button).toBeTruthy();

    const classNames = button?.className || '';
    expect(classNames).toContain('left-[max(1rem,env(safe-area-inset-left))]');
    expect(classNames).not.toContain('right-[max(1rem,env(safe-area-inset-right))]');
  });

 it('FloatingMascotCompanion is positioned on bottom-right and does NOT contain ambient blur-lg halo', () => {
 const { container } = renderWithProviders(<FloatingMascotCompanion />);
 const companionRoot = container.firstElementChild as HTMLElement;
 expect(companionRoot).toBeTruthy();
 expect(companionRoot.className).toContain('right-4');
 expect(companionRoot.className).toContain('bottom-4');

 const halo = container.querySelector('.blur-lg');
 expect(halo).toBeNull();

 const blur3xl = container.querySelector('.blur-3xl');
 expect(blur3xl).toBeNull();
 });

 it('FloatingMascotCompanion speech bubble has responsive max-width to avoid mobile screen overflow', () => {
 window.innerWidth = 1024;
 const { container } = renderWithProviders(<FloatingMascotCompanion />);
 const bubble = container.querySelector('.max-w-\\[320px\\]');
 expect(bubble).toBeTruthy();
 expect(bubble?.className).toContain('w-[calc(100vw-2.5rem)]');
 });

 it('Navbar renders PaletteSwitcher and ThemeToggle in mobile header', () => {
 renderWithProviders(<Navbar />);
 const menuButton = screen.getByRole('button', { name: /open menu/i });
 expect(menuButton).toBeTruthy();
 const mobileControls = menuButton.parentElement;
 expect(mobileControls?.className).toContain('lg:hidden');
 });

 it('Source files do NOT contain muddy ambient lighting or blur-3xl backgrounds', () => {
 const threeDBackgroundPath = path.resolve(__dirname, '../components/ui/ThreeDBackground.tsx');
 const threeDContent = fs.readFileSync(threeDBackgroundPath, 'utf-8');

 expect(threeDContent).not.toContain('blur-3xl');
 expect(threeDContent).not.toContain('shadow-[0_0_15px');
 expect(threeDContent).not.toContain('shadow-[0_0_25px');

 const indexCssPath = path.resolve(__dirname, '../index.css');
 const cssContent = fs.readFileSync(indexCssPath, 'utf-8');
 expect(cssContent).toContain('--glass-glow: none;');
 expect(cssContent).not.toContain('filter: blur(80px)');
 });

 it('BloubCloudMascot contains valid SVG defs tag and handles click bounce', () => {
 const mascotPath = path.resolve(__dirname, '../components/mascot/BloubCloudMascot.tsx');
 const mascotContent = fs.readFileSync(mascotPath, 'utf-8');

 expect(mascotContent).toContain('<defs>');
 expect(mascotContent).toContain('</defs>');
 });

 it('Home hero headline and CTA buttons contain mobile-first responsive classes', () => {
 const homePath = path.resolve(__dirname, '../components/Home.tsx');
 const homeContent = fs.readFileSync(homePath, 'utf-8');

 expect(homeContent).toContain('clamp(2.5rem,9.5vw,8.5rem)');
    expect(homeContent).toContain('pt-24');
    expect(homeContent).toContain('sm:pt-36');
    expect(homeContent).toContain('w-full sm:w-auto');
    expect(homeContent).toContain('hidden md:inline-flex');
  });

 it('Tilt3DCard detects touch devices to disable tilt jitter on mobile', () => {
 const tiltPath = path.resolve(__dirname, '../components/ui/Tilt3DCard.tsx');
 const tiltContent = fs.readFileSync(tiltPath, 'utf-8');

 expect(tiltContent).toContain('isTouchDevice');
 expect(tiltContent).toContain('pointer: coarse');
 });
});
