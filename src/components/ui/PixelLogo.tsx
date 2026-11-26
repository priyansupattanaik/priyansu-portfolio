const GLYPH = ["11110", "10001", "10001", "11110", "10000", "10000", "10000"];
const OFFSETS = [0, 6];

const PIXELS = OFFSETS.flatMap((ox) =>
  GLYPH.flatMap((row, r) => [...row].flatMap((ch, c) => (ch === "1" ? [{ x: ox + c, y: r }] : []))),
);

export function PixelLogo({ className, label = "Priyansu Pattanaik pixel logo", decorative = false }: { className?: string; label?: string; decorative?: boolean }) {
  return (
    <span className={className} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : label} aria-hidden={decorative ? true : undefined}>
      <svg viewBox="0 0 11 7" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" data-decor="" focusable="false">
        {PIXELS.map((pixel) => (
          <rect key={`${pixel.x}-${pixel.y}`} x={pixel.x} y={pixel.y} width={1} height={1} />
        ))}
      </svg>
    </span>
  );
}
