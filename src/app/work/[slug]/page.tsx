import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/redesign/SiteFooter";
import { caseStudies, caseStudyList, type CaseStudy } from "@/content/caseStudies";
import { profile } from "@/content/profile";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudyList.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies[slug as CaseStudy["slug"]];
  if (!study) return {};
  return {
    title: `${study.title} | ${profile.name}`,
    description: study.oneLiner,
    alternates: { canonical: `/work/${study.slug}` },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = caseStudies[slug as CaseStudy["slug"]];
  if (!study) notFound();

  return (
    <>
      <main id="main" tabIndex={-1} className="case-study-main">
        <div className="container grid-12">
          <div className="case-study-header">
            <Link className="inline-link" href="/#work">
              ← Back to work
            </Link>
            <h1 className="project-title" style={{ marginTop: "16px" }}>
              {study.title}
            </h1>
            <p className="project-one-liner" style={{ marginTop: "16px" }}>
              {study.oneLiner}
            </p>
            <div className="chapter-links">
              {study.links.live ? (
                <a
                  className="btn-primary"
                  href={study.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open live product
                </a>
              ) : null}
              <a
                className="btn-secondary"
                href={study.links.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub repository
              </a>
            </div>
          </div>

          <div className="case-study-body">
            <section className="cs-section">
              <h2 className="bg-heading">Problem</h2>
              <p className="exhibit-claim-body">{study.problem}</p>
            </section>

            <section className="cs-section">
              <h2 className="bg-heading">What I built</h2>
              <p className="exhibit-claim-body">{study.whatIBuilt}</p>
            </section>

            <section className="cs-section">
              <h2 className="bg-heading">Architecture</h2>
              <ol className="arch-diagram" aria-label={`${study.title} architecture flow`}>
                {study.architectureSteps.map((step, i) => (
                  <li key={step} className="arch-step">
                    <span className="arch-index" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="cs-section">
              <h2 className="bg-heading">Hard decision &amp; trade-off</h2>
              <p className="exhibit-claim-body">
                <strong>Decision:</strong> {study.decision.choice}
              </p>
              <p className="exhibit-claim-body" style={{ marginTop: "12px" }}>
                <strong>Trade-off:</strong> {study.decision.tradeOff}
              </p>
            </section>

            <section className="cs-section">
              <h2 className="bg-heading">How it handles uncertainty</h2>
              <p className="exhibit-claim-body">{study.uncertainty}</p>
            </section>

            <section className="cs-section">
              <h2 className="bg-heading">Known limitation</h2>
              <p className="exhibit-claim-body">{study.limitation}</p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
