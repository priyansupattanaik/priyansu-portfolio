import Link from "next/link";
import { EvidenceExhibit, type EvidenceAnnotation } from "./EvidenceExhibit";

const COPILOT_ANNOTATIONS: readonly EvidenceAnnotation[] = [
  {
    id: "cc-match",
    label: "Latest match",
    claim: "64% match tied to reviewed resume",
    detail:
      "Computed by deterministic keyword coverage against confirmed resume sections rather than unreviewed uploads.",
    region: { x: 4, y: 76, w: 22, h: 18 },
  },
  {
    id: "cc-readiness",
    label: "Prep index",
    claim: "Prep index, not hire odds",
    detail:
      "The readiness gauge explicitly labels itself as a preparation summary and refuses to predict hiring outcomes.",
    region: { x: 70, y: 4, w: 26, h: 42 },
  },
  {
    id: "cc-workflow",
    label: "Guided stages",
    claim: "Gaps feed directly into study",
    detail:
      "Missing terms from the Resume check flow into Interview practice, Learning resources, and Job matching.",
    region: { x: 5, y: 55, w: 90, h: 18 },
  },
];

export function CareerCopilotChapter() {
  return (
    <section className="light-chapter" aria-labelledby="cc-title">
      <div className="container grid-12">
        <div className="project-header light-header">
          <h2 id="cc-title" className="project-title">
            Career Copilot
          </h2>
          <p className="project-one-liner">
            Private career workspace that compares confirmed resumes against job descriptions using exact keyword evidence.
          </p>
        </div>

        <div className="chapter-exhibit">
          <EvidenceExhibit
            src="/evidence/career-copilot-dashboard.webp"
            width={2022}
            height={1584}
            alt="Career Copilot workspace dashboard showing a 64% latest resume match, 68 Career readiness labeled Prep index not hire odds, and the Resume, Interview, Learn, Apply workflow."
            caption="Career Copilot — demo workspace dashboard"
            annotations={COPILOT_ANNOTATIONS}
          />
          <div className="chapter-links">
            <a
              className="inline-link"
              href="https://careercopilotai.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live workspace
            </a>
            <Link className="inline-link" href="/work/career-copilot">
              Read case study
            </Link>
            <a
              className="inline-link"
              href="https://github.com/priyansupattanaik/career-copilot"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub repository
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
