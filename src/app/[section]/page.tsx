import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "@/app/page";
import { profile } from "@/content/profile";
import { siteDescription } from "@/lib/seo";
import { navItems, sectionIds } from "@/lib/sections";

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return sectionIds.map((section) => ({ section }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const item = navItems.find((entry) => entry.id === section);
  if (!item) return {};
  const title = `${item.label} | ${profile.name}`;
  const url = `/${section}`;
  const ogAlt = `${profile.name}, ${profile.title}`;
  return {
    title,
    description: siteDescription,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description: siteDescription,
      url,
      siteName: profile.name,
      type: "website",
      locale: "en_US",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: siteDescription,
      images: [{ url: "/opengraph-image", alt: ogAlt }],
    },
  };
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!sectionIds.includes(section as (typeof sectionIds)[number])) {
    notFound();
  }
  return <HomePage />;
}
