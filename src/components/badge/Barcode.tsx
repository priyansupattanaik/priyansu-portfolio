const widths = ["b2", "b4", "b6", "b8"] as const;

export function Barcode({ name }: { name: string }) {
  const bars = [...name.replaceAll(" ", "")].map((ch) => widths[ch.charCodeAt(0) % widths.length]);
  return (
    <div className="barcode" aria-hidden="true">
      {bars.map((kind, index) => (
        <span key={`${kind}-${index}`} className={`bar ${kind}`} />
      ))}
    </div>
  );
}
