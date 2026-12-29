import Image from "next/image";

export type EvidenceAnnotation = {
  id: string;
  label: string;
  claim: string;
  detail: string;
  /** Percentage box on the screenshot: left, top, width, height (0-100). */
  region: { x: number; y: number; w: number; h: number };
};

type EvidenceExhibitProps = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  annotations: readonly EvidenceAnnotation[];
};

export function EvidenceExhibit({
  src,
  width,
  height,
  alt,
  caption,
  annotations,
}: EvidenceExhibitProps) {
  return (
    <div className="exhibit-layout">
      <div>
        <div className="exhibit-frame">
          <Image
            src={src}
            width={width}
            height={height}
            alt={alt}
            priority
            sizes="(min-width: 1024px) 62vw, 100vw"
          />
        </div>
        <div className="exhibit-caption-bar">
          <span>{caption}</span>
          <span>2x capture, demo workspace</span>
        </div>
      </div>

      <ol className="exhibit-claims" aria-label="Evidence annotations" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {annotations.map((item, idx) => (
          <li key={item.id} className="exhibit-claim-item">
            <h2 className="exhibit-claim-title">
              <span className="exhibit-claim-marker" aria-hidden="true">
                {String.fromCharCode(65 + idx)}
              </span>
              <span>{item.claim}</span>
            </h2>
            <p className="exhibit-claim-body">{item.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
