import Link from "next/link";

export function VisionGuardChapter() {
  return (
    <section id="work" className="dark-chapter" aria-labelledby="vg-title">
      <div className="container grid-12">
        <div className="project-header">
          <h2 id="vg-title" className="project-title">
            Vision Guard AI
          </h2>
          <p className="project-one-liner">
            Evidence-first CCTV retrieval that turns video into timestamped detector and event facts, and refuses claims without stored proof.
          </p>
        </div>

        <div className="vg-grid">
          <div className="vg-col-main vg-contract-block">
            <h3 className="vg-subhead">Query &amp; refusal contract</h3>

            <div className="vg-row">
              <div className="vg-label">Query routed to detector_fact</div>
              <p className="vg-text">&ldquo;find the person&rdquo;</p>
              <p className="vg-muted">
                Routed to stored YOLO11 detections and BoT-SORT track IDs. Every retained frame keeps its decoder timestamp, source frame number, bounding boxes, and track ID.
              </p>
            </div>

            <div className="vg-row">
              <div className="vg-label">Unsupported query refused (--absent-query)</div>
              <p className="vg-text">&ldquo;find the elephant&rdquo;</p>
              <p className="vg-muted">
                Abstains with a precise limitation when no stored detector or event evidence supports the query. Unverified multimodal scene text stays labeled as semantic_description, never fact.
              </p>
            </div>

            <div className="vg-row">
              <div className="vg-label">End-to-end verification command</div>
              <pre className="code-block">
                <code>
                  {`python scripts/run_colab_e2e.py --video sample_videos/asset3.mp4 \\
  --query "find the person" --absent-query "find the elephant"`}
                </code>
              </pre>
            </div>
          </div>

          <div className="vg-col-side vg-contract-block">
            <h3 className="vg-subhead">Deterministic pipeline</h3>
            <div className="vg-row">
              <div className="vg-label">Frame handling</div>
              <p className="vg-muted">
                Decodes every frame in source order and drops only exact pixel-identical consecutive duplicates — no fixed-second sampling or forced keyframe intervals.
              </p>
            </div>
            <div className="vg-row">
              <div className="vg-label">Event graph rules</div>
              <p className="vg-muted">
                Emits first-observed state, measured movement, observed dwell, and zone transitions as event_fact. Stationary tracks are never reported as movement.
              </p>
            </div>
            <div className="chapter-links">
              <Link className="inline-link" href="/work/vision-guard-ai">
                Read case study
              </Link>
              <a
                className="inline-link"
                href="https://github.com/priyansupattanaik/visionguard-VideoRAG"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub repository
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
