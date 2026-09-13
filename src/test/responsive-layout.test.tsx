import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import ScrollToTop from '../components/ScrollToTop';
import Navbar from '../components/Navbar';
import MobileBottomNav from '../components/MobileBottomNav';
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
      {ui}
    </QueryClientProvider>
  );
};

describe('Responsive Layout & Viewport Anti-Overlap Tests', () => {
  it('ScrollToTop is positioned on bottom-left and offset above mobile bottom nav to prevent overlap', () => {
    const { container } = render(<ScrollToTop />);
    const button = container.querySelector('button[aria-label="Scroll to top"]');
    expect(button).toBeTruthy();

    const classNames = button?.className || '';
    expect(classNames).toContain('left-[max(1rem,env(safe-area-inset-left))]');
    expect(classNames).toContain('bottom-[calc(4.5rem+env(safe-area-inset-bottom))]');
    expect(classNames).toContain('lg:bottom-[max(1.25rem,env(safe-area-inset-bottom))]');
  });

  it('MobileBottomNav renders 5 core navigation buttons with icons', () => {
    const { container } = render(<MobileBottomNav />);
    const nav = container.querySelector('nav[aria-label="Mobile navigation"]');
    expect(nav).toBeTruthy();

    const buttons = nav?.querySelectorAll('button');
    expect(buttons?.length).toBe(5);
    expect(nav?.className).toContain('mobile-nav');
    expect(nav?.className).toContain('z-mobile-nav');
  });

  it('Navbar renders sticky header with ThemeToggle and centered links on desktop', () => {
    const { container } = renderWithProviders(<Navbar />);
    const header = container.querySelector('header');
    expect(header).toBeTruthy();
    expect(header?.className).toContain('navbar');
    expect(header?.className).toContain('h-12');

    // Desktop nav links exist
    const desktopNav = header?.querySelector('nav.hidden.lg\\:flex');
    expect(desktopNav).toBeTruthy();
  });

  it('Source files do NOT contain muddy ambient lighting or blur-3xl backgrounds', () => {
    const threeDBackgroundPath = path.resolve(__dirname, '../components/ui/ThreeDBackground.tsx');
    const threeDContent = fs.readFileSync(threeDBackgroundPath, 'utf-8');

    expect(threeDContent).not.toContain('blur-3xl');
    expect(threeDContent).not.toContain('shadow-[0_0_15px');
    expect(threeDContent).not.toContain('shadow-[0_0_25px');

    const indexCssPath = path.resolve(__dirname, '../index.css');
    const cssContent = fs.readFileSync(indexCssPath, 'utf-8');
    expect(cssContent).toContain('.grain-overlay');
    expect(cssContent).toContain('.mobile-nav');
    expect(cssContent).not.toContain('filter: blur(80px)');
  });

  it('Home hero headline and CTA buttons contain responsive layout classes', () => {
    const homePath = path.resolve(__dirname, '../components/Home.tsx');
    const homeContent = fs.readFileSync(homePath, 'utf-8');

    expect(homeContent).toContain('clamp(3.5rem,12vw,10rem)');
    expect(homeContent).toContain('pt-28');
    expect(homeContent).toContain('sm:pt-36');
    expect(homeContent).toContain('min-h-[100dvh]');
  });

  it('Tilt3DCard detects touch devices to disable tilt jitter on mobile', () => {
    const tiltPath = path.resolve(__dirname, '../components/ui/Tilt3DCard.tsx');
    const tiltContent = fs.readFileSync(tiltPath, 'utf-8');

    expect(tiltContent).toContain('isTouchDevice');
    expect(tiltContent).toContain('pointer: coarse');
  });
});
