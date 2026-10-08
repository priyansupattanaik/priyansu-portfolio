export default function Tooltip({ text, x, y }: { text: string; x: number; y: number }) {
  return (
    <span role="tooltip" className="gh-tip t-meta" style={{ left: x, top: y }}>
      {text}
    </span>
  );
}
