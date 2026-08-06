function Sphere({ id, cx = "35%", cy = "30%", top, bottom, edge }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx={cx} cy={cy} r="75%">
          <stop offset="0%" stopColor={top} />
          <stop offset="35%" stopColor={top} stopOpacity="0.7" />
          <stop offset="75%" stopColor={bottom} stopOpacity="0.35" />
          <stop offset="100%" stopColor={bottom} stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="25" fill={`url(#${id})`} />
      <circle cx="32" cy="32" r="25" fill="none" stroke={edge} strokeOpacity="0.35" strokeWidth="1.2" />
      <ellipse cx="24.5" cy="24" rx="8" ry="12" transform="rotate(-24 24.5 24)" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

function Ring({ id, stroke, from, to, width = 6 }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="20" fill="none" stroke={`url(#${id})`} strokeWidth={width} opacity="0.9" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.4" />
    </svg>
  );
}

function Cube({ className = "" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 10 L52 20 L32 30 L12 20 Z" fill="#f5efe1" />
      <path d="M12 20 L32 30 L32 50 L12 40 Z" fill="#cbae7c" />
      <path d="M52 20 L32 30 L32 50 L52 40 Z" fill="#8b623e" />
      <path d="M32 30 L32 50" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M12 20 L12 40 M52 20 L52 40" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
    </svg>
  );
}

function Gem({ id, top, bottom, edge }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d="M32 7 L47 31 L32 57 L17 31 Z" fill={`url(#${id})`} stroke={edge} strokeOpacity="0.4" strokeWidth="1.2" />
      <path d="M17 31 L32 57 L47 31" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M32 7 L17 31 L32 57" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
      <path d="M32 7 L47 31 L32 57" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="0.8" />
    </svg>
  );
}

function Orb() {
  return <div className="orb" aria-hidden="true" />;
}

const SHAPES = [
  { x: "7%", y: "15%", size: 52, drift: "shape-drift-1", motion: "shape-spin", delay: 0, el: <Sphere id="sphAzure" top="#ffffff" bottom="#0b6bd6" edge="#0b6bd6" /> },
  { x: "84%", y: "22%", size: 58, drift: "shape-drift-2", motion: "shape-spin-slow", delay: 0.6, el: <Ring id="ringGold" from="#dcc9a4" to="#8b623e" width={6} /> },
  { x: "13%", y: "72%", size: 44, drift: "shape-drift-3", motion: "shape-spin-slow", delay: 1.2, el: <Cube /> },
  { x: "90%", y: "9%", size: 36, drift: "shape-drift-1", motion: "shape-bob", delay: 0.9, el: <Gem id="gemAzure" top="#dceeff" bottom="#1f86ee" edge="#0b6bd6" /> },
  { x: "3%", y: "44%", size: 32, drift: "shape-drift-3", motion: "shape-spin", delay: 0.3, el: <Sphere id="sphBeige" top="#fffdf6" bottom="#cbae7c" edge="#8b623e" /> },
  { x: "88%", y: "78%", size: 60, drift: "shape-drift-2", motion: "shape-spin", delay: 1.8, el: <Ring id="ringBlack" from="#334155" to="#0f172a" width={3} /> },
  { x: "50%", y: "6%", size: 14, drift: "shape-drift-1", motion: "shape-bob", delay: 0.4, el: <Orb /> },
  { x: "38%", y: "85%", size: 30, drift: "shape-drift-1", motion: "shape-spin-slow", delay: 2.4, el: <Cube /> },
  { x: "70%", y: "58%", size: 26, drift: "shape-drift-3", motion: "shape-bob", delay: 1.5, el: <Gem id="gemBeige" top="#fbf4e4" bottom="#bf965e" edge="#8b623e" /> },
  { x: "30%", y: "18%", size: 22, drift: "shape-drift-2", motion: "shape-spin", delay: 2, el: <Sphere id="sphClear" top="#ffffff" bottom="#4da3fb" edge="#0b6bd6" /> },
  { x: "61%", y: "40%", size: 30, drift: "shape-drift-3", motion: "shape-bob", delay: 0.8, el: <Sphere id="sphBeige2" top="#fffaf0" bottom="#bf965e" edge="#8b623e" /> },
  { x: "22%", y: "32%", size: 40, drift: "shape-drift-1", motion: "shape-spin-slow", delay: 1.4, el: <Ring id="ringBeige" from="#e9dfc8" to="#bf965e" width={5} /> },
  { x: "64%", y: "86%", size: 34, drift: "shape-drift-2", motion: "shape-bob", delay: 0.5, el: <Gem id="gemCream" top="#fffdf6" bottom="#dcc9a4" edge="#8b623e" /> },
];

export default function Aura() {
  return (
    <div className="aura" aria-hidden="true">
      <div className="aura-orb aura-orb-1" />
      <div className="aura-orb aura-orb-2" />
      <div className="aura-orb aura-orb-3" />
      <div className="aura-orb aura-orb-4" />
      <div className="aura-sheen" />
      {SHAPES.map((s, i) => (
        <div
          key={i}
          className={`shape ${s.drift}`}
          style={{ left: s.x, top: s.y, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        >
          <div className={s.motion}>{s.el}</div>
        </div>
      ))}
    </div>
  );
}
