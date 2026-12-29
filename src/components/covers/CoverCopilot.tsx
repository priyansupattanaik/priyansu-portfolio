import Image from "next/image";

export function CoverCopilot() {
  return (
    <div className="cover-frame cover-shot" data-cover="">
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
      </div>
      <div className="cover-viewport">
        <Image
          className="cover-image"
          src="/projects/career-copilot.webp"
          alt="Career Copilot landing page"
          fill
          sizes="(max-width: 768px) 100vw, 640px"
          style={{ objectFit: "cover", objectPosition: "top center" }}
        />
      </div>
    </div>
  );
}
