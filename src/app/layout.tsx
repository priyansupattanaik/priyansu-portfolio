import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { LenisProvider } from "@/components/layout/lenis-provider";
import { Cursor } from "@/components/layout/cursor";
import { PageLoader } from "@/components/layout/page-loader";
import { CommandPalette } from "@/components/layout/command-palette";
import { Grain } from "@/components/layout/grain";
import { Navbar } from "@/components/layout/navbar";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { MANIFEST } from "@/data/content";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(MANIFEST.profile.siteUrl),
  title: {
    default: `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`,
    template: `%s — ${MANIFEST.profile.name}`,
  },
  description: MANIFEST.profile.tagline,
  authors: [{ name: MANIFEST.profile.name, url: MANIFEST.profile.siteUrl }],
  creator: MANIFEST.profile.name,
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: MANIFEST.profile.siteUrl,
    title: `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`,
    description: MANIFEST.profile.tagline,
    siteName: `${MANIFEST.profile.name} Portfolio`,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${MANIFEST.profile.name} — ${MANIFEST.profile.role}`,
    description: MANIFEST.profile.tagline,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: MANIFEST.profile.name,
    jobTitle: MANIFEST.profile.role,
    url: MANIFEST.profile.siteUrl,
    email: MANIFEST.profile.email,
    sameAs: MANIFEST.socials.map((s) => s.url),
    description: MANIFEST.profile.tagline,
  };

  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[var(--bg)] text-[var(--text)] antialiased selection:bg-[var(--accent)]/30">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:rounded-[var(--radius-sm)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-mono focus:text-[13px] focus:text-[var(--accent-ink)]"
        >
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LenisProvider>
            <ScrollProgress />
            <Cursor />
            <PageLoader />
            <CommandPalette />
            <Grain />
            <Navbar />
            {children}
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
