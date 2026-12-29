import Image from "next/image";
import Link from "next/link";

export function AegisNodeChapter() {
  return (
    <section className="dark-chapter" aria-labelledby="aegis-title">
      <div className="container grid-12">
        <div className="project-header">
          <h2 id="aegis-title" className="project-title">
            AegisNode
          </h2>
          <p className="project-one-liner">
            Windows CLI checking npm install pre-fetch against ~219,000 OSV malicious packages, paired with a Next.js typosquatting detector.
          </p>
        </div>

        <div className="vg-grid">
          <div className="vg-col-main">
            <div className="exhibit-frame dark-frame">
              <Image
                src="/evidence/aegisnode-scanner.webp"
                width={1901}
                height={1157}
                loading="eager"
                alt="AegisNode live scanner checking crossenv and returning BLOCKED with AEGISNODE SECURITY OVERRIDE: Levenshtein distance 1 from cross-env."
                sizes="(min-width: 1024px) 54vw, 100vw"
              />
            </div>
            <div className="exhibit-caption-bar dark-caption">
              <span>Live scanner on npm-aegisnode.vercel.app</span>
              <span>2x capture</span>
            </div>
          </div>

          <div className="vg-col-side vg-contract-block">
            <h3 className="vg-subhead">Pre-fetch check &amp; decision</h3>
            <div className="vg-row">
              <div className="vg-label">Terminal check</div>
              <pre className="code-block">
                <code>
                  {`$ npm install crossenv
[AEGISNODE SECURITY OVERRIDE]: Installation blocked.
Package 'crossenv' flagged as TYPOSQUAT -
Levenshtein distance 1 from "cross-env".`}
                </code>
              </pre>
            </div>
            <div className="vg-row">
              <div className="vg-label">Dataset checked</div>
              <p className="vg-muted">
                Checks a local cache of ~219,000 OSV malicious packages first, then queries the heuristic API for 404s, newly published packages, or edit distance &le; 2.
              </p>
            </div>
            <div className="vg-row">
              <div className="vg-label">Trade-off</div>
              <p className="vg-muted">
                Fails open if the cloud API is unreachable so network outages never block legitimate installs, while resolving absolute paths to node.exe and npm-cli.js to avoid hook loops.
              </p>
            </div>
            <div className="chapter-links">
              <a
                className="inline-link"
                href="https://npm-aegisnode.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Live scanner
              </a>
              <Link className="inline-link" href="/work/aegisnode">
                Read case study
              </Link>
              <a
                className="inline-link"
                href="https://github.com/priyansupattanaik/aegis-node"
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
