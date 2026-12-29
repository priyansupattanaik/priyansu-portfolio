import { profile } from "@/content/profile";
import { EvidenceExhibit, type EvidenceAnnotation } from "./EvidenceExhibit";

const HERO_ANNOTATIONS: readonly EvidenceAnnotation[] = [
  {
    id: "score-contract",
    label: "Deterministic match score",
    claim: "64% match, not a hiring prediction",
    detail:
      "Counts reviewed job-description terms present in the confirmed resume (evidence-keyword-coverage-v4), avoiding opaque embedding scores or fabricated hire odds.",
    region: { x: 64, y: 4, w: 33, h: 25 },
  },
  {
    id: "missing-gap",
    label: "Explicit gap",
    claim: "Missing requirements stay visible",
    detail:
      "Unmatched terms like Docker are surfaced directly under Gaps to review and linked to study resources rather than smoothed over.",
    region: { x: 63, y: 33, w: 34, h: 27 },
  },
  {
    id: "source-provenance",
    label: "Source provenance",
    claim: "Refuses to fabricate missing resume text",
    detail:
      "When an older run did not store the original resume lines, the report states Resume unavailable and lists 0 Strong, 0 Partial, 1 Not found.",
    region: { x: 2, y: 33, w: 58, h: 64 },
  },
];

export function HeroSection() {
  return (
    <section id="hero" className="hero-section">
      <div className="container grid-12">
        <h1 className="hero-headline">I build AI that shows its evidence.</h1>

        <div className="hero-meta-row">
          <p className="hero-lead">
            Priyansu Pattanaik — AI engineer building retrieval, verification, and developer security systems.
          </p>
          <div className="hero-actions">
            <a className="btn-primary" href="#work">
              See the work
            </a>
            <a
              className="btn-secondary"
              href="/Priyansu_Pattanaik_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume (PDF)
            </a>
          </div>
        </div>

        <div className="hero-exhibit">
          <EvidenceExhibit
            src="/evidence/career-copilot-report.webp"
            width={2022}
            height={2205}
            priority
            alt="Career Copilot analysis report showing a 64% Backend Engineer resume match, Docker listed under Gaps to review, and Requirement evidence stating no matching evidence was identified."
            caption={`Career Copilot — real analysis report (${profile.name} portfolio exhibit)`}
            annotations={HERO_ANNOTATIONS}
          />
        </div>
      </div>
    </section>
  );
}
