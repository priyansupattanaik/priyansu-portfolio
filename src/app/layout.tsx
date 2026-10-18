import type { ReactNode } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SkipLink } from '@/components/layout/skip-link';
import { CursorGlow } from '@/components/motion/cursor-glow';
import { RevealObserver } from '@/components/motion/reveal-observer';
import { ThemeScript } from '@/components/theme/theme-script';
import { siteMetadata, siteViewport } from '@/lib/metadata';

import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-sans',
  preload: true,
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
  preload: true,
});

export const metadata = siteMetadata;
export const viewport = siteViewport;

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: Readonly<RootLayoutProps>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <SkipLink />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="portfolio-main focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <CursorGlow />
        <RevealObserver />
        <p id="live-status" role="status" aria-live="polite" className="sr-only" />
      </body>
    </html>
  );
}
