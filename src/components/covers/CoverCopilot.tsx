import Image from "next/image";

export function CoverCopilot() {
  return (
    <div className="cover-frame cover-shot" data-cover="">
      <Image
        className="cover-image"
        src="/projects/career-copilot.png"
        alt="Career Copilot landing page"
        fill
        sizes="(max-width: 768px) 100vw, 640px"
      />
    </div>
  );
}
