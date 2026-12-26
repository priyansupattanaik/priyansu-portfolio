import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { RouteScroll } from "@/components/route/RouteScroll";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { profile } from "@/content/profile";
import { siteDescription, siteTitle, structuredData } from "@/lib/seo";
import "@/styles/globals.css";
import "@/styles/motion-copilot.css";
import "@/styles/motion-aegis.css";
import "@/styles/motion-sections.css";
import "@/styles/motion-ambient.css";

const display = Bricolage_Grotesque({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: true,
});

const body = Hanken_Grotesk({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
  adjustFontFallback: true,
});

const mono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fc" },
    { media: "(prefers-color-scheme: dark)", color: "#06080d" },
  ],
  colorScheme: "light dark",
};

// Runs before first paint so the stored or system theme never flashes.
const THEME_SCRIPT =
  "(function(){try{var s=localStorage.getItem('theme');var k=s==='dark'||s==='light';var d=k?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;var t=d?'dark':'light';r.dataset.theme=t;r.dataset.themeSource=k?'stored':'system';r.style.colorScheme=t;if(k){var c=d?'#06080d':'#f7f9fc';document.querySelectorAll('meta[name=\"theme-color\"]').forEach(function(m){m.setAttribute('content',c)})}}catch(e){}})()";

const ogAlt = `${profile.name}, ${profile.title}`;
const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: ogAlt,
};
const twitterImage = { url: "/opengraph-image", alt: ogAlt };

export const metadata: Metadata = {
  metadataBase: new URL(`https://${profile.domain}`),
  title: { default: siteTitle, template: "%s" },
  description: siteDescription,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: `https://${profile.domain}` }],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "/",
    siteName: profile.name,
    type: "website",
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [twitterImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: "window.__sectionPush=history.pushState.bind(history)" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <link rel="preload" as="image" href="/priyansu.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <noscript>
          <style>{"[data-motion]{opacity:1!important;transform:none!important;animation:none!important}"}</style>
        </noscript>
        <a className="skip" href="#main">Skip to content</a>
        <div className="surface-grain" aria-hidden="true" />
        <div className="arch-rails" aria-hidden="true" />
        <MotionRoot />
        <RouteScroll />
        <Nav />
        <CommandPalette />
        {children}
        <Footer />
      </body>
    </html>
  );
}
