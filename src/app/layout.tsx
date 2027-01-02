import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Bricolage_Grotesque, Caveat, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SiteFrame } from "@/components/site/SiteFrame";
import { profile } from "@/content/profile";
import { siteDescription, siteTitle, structuredData } from "@/lib/seo";
import "@/styles/globals.css";
import "@/styles/motion-sections.css";
import "@/styles/motion-ambient.css";
import "@/styles/annotated-cursor.css";
import "@/styles/instrument.css";
import "@/styles/blueprint.css";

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
  adjustFontFallback: true,
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f7fb",
  colorScheme: "light dark",
};

// Runs before first paint so the solar-clock theme never flashes.
const THEME_SCRIPT =
  "(function(){try{var pref=null;try{pref=localStorage.getItem('theme-override')}catch(e){}var p=new URLSearchParams(location.search).get('solar');var t,ph;if(pref==='light'||pref==='dark'){t=pref;ph=pref==='light'?'day':'night'}else if(p==='night'){t='dark';ph='night'}else if(p==='twilight'){t='dark';ph='twilight'}else if(p==='dusk'){t='dark';ph='dusk'}else if(p==='dawn'){t='light';ph='dawn'}else if(p==='golden'){t='light';ph='golden'}else if(p==='day'){t='light';ph='day'}else{var st=null,sp=null;try{st=sessionStorage.getItem('solar-theme');sp=sessionStorage.getItem('solar-phase')}catch(e){}if(st==='dark'||st==='light'){t=st;if(sp)ph=sp}else{var h=new Date().getHours()+new Date().getMinutes()/60;t=h>=6&&h<18.5?'light':'dark'}}var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;if(ph){r.dataset.solarPhase=ph;r.style.setProperty('--solar-phase',ph)}var c=t==='dark'?'#05070c':'#f4f7fb';document.querySelectorAll('meta[name=\"theme-color\"]').forEach(function(m){m.setAttribute('content',c)})}catch(e){}})()";

const ogAlt = `${profile.name}, ${profile.title}`;
const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: ogAlt,
  type: "image/png",
};
const twitterImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: ogAlt,
  type: "image/png",
};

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
  appleWebApp: {
    capable: true,
    title: profile.given,
    statusBarStyle: "default",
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

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: "window.__sectionPush=history.pushState.bind(history)" }} />
        <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <link rel="preload" as="image" href="/priyansu.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <noscript>
          <style>{"[data-motion]{opacity:1!important;transform:none!important;animation:none!important}"}</style>
        </noscript>
        <MotionProvider>
          <SiteFrame>{children}</SiteFrame>
        </MotionProvider>
      </body>
    </html>
  );
}
