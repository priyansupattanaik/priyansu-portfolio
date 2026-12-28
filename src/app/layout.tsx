import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { RouteScroll } from "@/components/route/RouteScroll";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { SolarSync } from "@/components/sections/SolarSync";
import { AnnotatedCursor } from "@/components/ui/AnnotatedCursor";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { profile } from "@/content/profile";
import { siteDescription, siteTitle, structuredData } from "@/lib/seo";
import "@/styles/globals.css";
import "@/styles/motion-copilot.css";
import "@/styles/motion-aegis.css";
import "@/styles/motion-sections.css";
import "@/styles/motion-ambient.css";
import "@/styles/annotated-cursor.css";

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

const hand = Caveat({
  weight: ["500"],
  subsets: ["latin"],
  variable: "--font-hand-face",
  display: "swap",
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

// Runs before first paint so the solar-clock theme never flashes.
const THEME_SCRIPT =
  "(function(){try{var p=new URLSearchParams(location.search).get('solar');var t,ph;if(p==='night'){t='dark';ph='night'}else if(p==='twilight'){t='dark';ph='twilight'}else if(p==='dusk'){t='dark';ph='dusk'}else if(p==='dawn'){t='light';ph='dawn'}else if(p==='golden'){t='light';ph='golden'}else if(p==='day'){t='light';ph='day'}else{var st=null,sp=null;try{st=sessionStorage.getItem('solar-theme');sp=sessionStorage.getItem('solar-phase')}catch(e){}if(st==='dark'||st==='light'){t=st;if(sp)ph=sp}else{var h=new Date().getHours()+new Date().getMinutes()/60;t=h>=6&&h<18.5?'light':'dark'}}var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;if(ph){r.dataset.solarPhase=ph;r.style.setProperty('--solar-phase',ph)}var c=t==='dark'?'#06080d':'#f7f9fc';document.querySelectorAll('meta[name=\"theme-color\"]').forEach(function(m){m.setAttribute('content',c)})}catch(e){}})()";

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
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon",
  },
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
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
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
        <MotionProvider>
          <SolarSync />
          <MotionRoot />
          <AnnotatedCursor />
          <ScrollProgress />
          <RouteScroll />
          <Nav />
          {children}
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
