import './Loader.css';

const TRACES: { d: string; color: 'purple' | 'blue' | 'yellow' | 'green' | 'red' }[] = [
  { d: 'M100 100 H200 V210 H276', color: 'purple' },
  { d: 'M80 180 H180 V230 H276', color: 'blue' },
  { d: 'M60 260 H150 V250 H276', color: 'yellow' },
  { d: 'M100 350 H200 V270 H276', color: 'green' },
  { d: 'M700 90 H560 V210 H524', color: 'blue' },
  { d: 'M740 160 H580 V230 H524', color: 'green' },
  { d: 'M720 250 H590 V250 H524', color: 'red' },
  { d: 'M680 340 H570 V270 H524', color: 'yellow' },
];
const PIN_Y = [205, 225, 245, 265];
const DOTS: [number, number][] = [
  [100, 100], [80, 180], [60, 260], [100, 350],
  [700, 90], [740, 160], [720, 250], [680, 340],
];

export default function Loader() {
  return (
    <div className="loading-main-container" role="status" aria-label="Loading portfolio">
      <div className="loading-loader">
        <svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chipGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2d2d2d" />
              <stop offset="100%" stopColor="#0f0f0f" />
            </linearGradient>
            <linearGradient id="textGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eeeeee" />
              <stop offset="100%" stopColor="#888888" />
            </linearGradient>
            <linearGradient id="pinGradient" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#bbbbbb" />
              <stop offset="50%" stopColor="#888888" />
              <stop offset="100%" stopColor="#555555" />
            </linearGradient>
          </defs>
          <g id="traces">
            {TRACES.map((t) => (
              <g key={t.d}>
                <path d={t.d} className="loading-trace-bg" />
                <path d={t.d} className={`loading-trace-flow loading-${t.color}`} />
              </g>
            ))}
          </g>
          <rect x="280" y="190" width="240" height="100" rx="20" ry="20" fill="url(#chipGradient)" stroke="#222" strokeWidth="3" filter="drop-shadow(0 0 6px rgba(0,0,0,0.8))" />
          {PIN_Y.map((y) => (
            <rect key={`l${y}`} x="272" y={y} width="8" height="10" fill="url(#pinGradient)" rx="2" />
          ))}
          {PIN_Y.map((y) => (
            <rect key={`r${y}`} x="520" y={y} width="8" height="10" fill="url(#pinGradient)" rx="2" />
          ))}
          <text x="400" y="240" fontFamily="Arial, sans-serif" fontSize="22" fill="url(#textGradient)" textAnchor="middle" alignmentBaseline="middle">
            Loading portfolio...
          </text>
          {DOTS.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="black" />
          ))}
        </svg>
      </div>
    </div>
  );
}
