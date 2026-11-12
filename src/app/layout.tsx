import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { RouteScroll } from "@/components/route/RouteScroll";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { profile } from "@/content/profile";
import "@/styles/globals.css";

const display = Bricolage_Grotesque({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: true,
});

const body = Hanken_Grotesk({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
  adjustFontFallback: true,
});

const mono = JetBrains_Mono({
  weight: "400",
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
    { media: "(prefers-color-scheme: light)", color: "#e9edf3" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

// Runs before first paint so the stored or system theme never flashes.
const THEME_SCRIPT =
  "(function(){try{var s=localStorage.getItem('theme');var k=s==='dark'||s==='light';var d=k?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;var t=d?'dark':'light';r.dataset.theme=t;r.dataset.themeSource=k?'stored':'system';r.style.colorScheme=t;if(k){var c=d?'#000000':'#e9edf3';document.querySelectorAll('meta[name=\"theme-color\"]').forEach(function(m){m.setAttribute('content',c)})}}catch(e){}})()";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${profile.domain}`),
  title: "Priyansu Pattanaik | AI Engineer",
  description: "Priyansu Pattanaik, AI Engineer.",
  alternates: { canonical: "/" },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "Priyansu Pattanaik | AI Engineer",
    description: "Priyansu Pattanaik, AI Engineer.",
    url: "/",
    siteName: profile.name,
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preload" as="image" href="/priyansu.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <noscript>
          <style>{"[data-motion]{opacity:1!important;transform:none!important;animation:none!important}"}</style>
        </noscript>
        <a className="skip" href="#main">Skip to content</a>
        <MotionRoot />
        <RouteScroll />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
