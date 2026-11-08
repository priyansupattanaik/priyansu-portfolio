import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { DotDrift } from "@/components/motion/DotDrift";
import { PressableSpring } from "@/components/motion/PressableSpring";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { profile } from "@/content/profile";
import "@/styles/globals.css";

const display = Bricolage_Grotesque({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
});

const body = Hanken_Grotesk({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
});

const mono = JetBrains_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${profile.domain}`),
  title: "Priyansu Pattanaik | AI Engineer",
  description: "Priyansu Pattanaik, AI Engineer.",
  alternates: { canonical: "/" },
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
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important;animation:none!important}"}</style>
        </noscript>
        <a className="skip" href="#main-content">Skip to content</a>
        <DotDrift />
        <PressableSpring />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
