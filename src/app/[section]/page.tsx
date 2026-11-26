import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "@/app/page";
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
  return {
    title: `${item.label} | Priyansu Pattanaik`,
    description: siteDescription,
    alternates: { canonical: "/" },
  };
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!sectionIds.includes(section as (typeof sectionIds)[number])) {
    notFound();
  }
  return <HomePage />;
}
