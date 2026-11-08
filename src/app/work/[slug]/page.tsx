import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/sections/CaseStudy";
import { projectBySlug, projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.filter((item) => item.caseStudy).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project?.caseStudy) return {};
  return {
    title: "Priyansu Pattanaik | AI Engineer",
    description: "Priyansu Pattanaik, AI Engineer.",
    alternates: { canonical: `/work/${project.slug}` },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project?.caseStudy) notFound();
  return <CaseStudy project={project} />;
}
