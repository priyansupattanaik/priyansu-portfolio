import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/sections/CaseStudy";
import { profile } from "@/content/profile";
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
    title: `${project.name} | ${profile.name}`,
    description: project.caption,
    alternates: { canonical: `/work/${project.slug}` },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project?.caseStudy) notFound();
  return <CaseStudy project={project} />;
}
