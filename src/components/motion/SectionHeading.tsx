import type { CSSProperties } from "react";

export function SectionHeading({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <h2 className="section-title section-heading" aria-label={children} data-nav-heading="">
      {words.map((word, index) => (
        <span className="word-mask line-mask" key={`${word}-${index}`}>
          <span
            className="word"
            data-reveal=""
            data-anim="word"
            aria-hidden="true"
            style={{ "--i": Math.min(index, 8) } as CSSProperties}
          >
            {word}
            {index < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </h2>
  );
}
