import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "@/app/page";
import { profile } from "@/content/profile";
import { siteDescription } from "@/lib/seo";
import { navItems, sectionIds, type SectionId } from "@/lib/sections";

const SECTION_DESCRIPTIONS: Record<SectionId, string> = {
  work: "Selected AI engineering projects by Priyansu Pattanaik — Career Copilot, Vision Guard AI, AegisNode, Prompt LAB, and Stockwise.",
  experience: "Work experience, education, and verified certifications of Priyansu Pattanaik, AI Engineer.",
  skills: "Technical skills of Priyansu Pattanaik across AI/ML, LLMs, RAG, Python, TypeScript, React, and Next.js.",
  connect: "Connect with Priyansu Pattanaik on GitHub, LinkedIn, Medium, and email.",
  contact: "Get in touch with Priyansu Pattanaik for AI/ML engineering roles and collaborations.",
};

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
  const description = SECTION_DESCRIPTIONS[item.id] ?? siteDescription;
  const url = `/${section}`;
  const ogAlt = `${profile.name}, ${profile.title}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: profile.name,
      type: "website",
      locale: "en_US",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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
