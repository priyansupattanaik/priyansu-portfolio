import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { PortfolioModeProvider } from "@/components/mode/PortfolioModeProvider";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { RouteScroll } from "@/components/route/RouteScroll";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { profile } from "@/content/profile";
import { siteDescription, siteTitle, structuredData } from "@/lib/seo";
import "@/styles/globals.css";

const inter = Inter({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-inter-face",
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

const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif-face",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08080A",
  colorScheme: "dark",
};

const MODE_INIT_SCRIPT =
  "(function(){try{var r=document.documentElement;r.dataset.theme='dark';r.style.colorScheme='dark';var p=new URLSearchParams(location.search).get('mode');var m=p==='designer'?'designer':p==='engineer'?'engineer':(localStorage.getItem('portfolio-mode')==='designer'?'designer':'engineer');r.dataset.mode=m;}catch(e){}})()";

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
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-mode="engineer"
      className={`${inter.variable} ${mono.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: "window.__sectionPush=history.pushState.bind(history)" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
        <link rel="preload" as="image" href="/priyansu.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <noscript>
          <style>{"[data-motion]{opacity:1!important;transform:none!important;animation:none!important}"}</style>
        </noscript>
        <PortfolioModeProvider>
          <a className="skip" href="#main">Skip to content</a>
          <MotionRoot />
          <RouteScroll />
          <Nav />
          {children}
          <Footer />
        </PortfolioModeProvider>
      </body>
    </html>
  );
}
