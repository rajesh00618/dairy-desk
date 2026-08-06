import CowLogo from "./CowLogo";

const BUBBLES = [
  { left: "6%", top: "18%", size: 10, delay: 0, dur: 7 },
  { left: "88%", top: "12%", size: 7, delay: 1.2, dur: 6 },
  { left: "16%", top: "72%", size: 12, delay: 0.6, dur: 8 },
  { left: "30%", top: "30%", size: 6, delay: 2, dur: 5.5 },
  { left: "70%", top: "62%", size: 9, delay: 0.3, dur: 7.5 },
  { left: "48%", top: "84%", size: 8, delay: 1.6, dur: 6.5 },
  { left: "92%", top: "78%", size: 14, delay: 0.9, dur: 9 },
  { left: "58%", top: "14%", size: 5, delay: 2.4, dur: 6 },
  { left: "38%", top: "58%", size: 7, delay: 0.2, dur: 7 },
  { left: "82%", top: "38%", size: 6, delay: 1.8, dur: 6.5 },
  { left: "10%", top: "42%", size: 9, delay: 2.8, dur: 8 },
  { left: "64%", top: "92%", size: 11, delay: 1.1, dur: 7 },
];

export default function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="cloud c3" />

      <div className="drop d1" />
      <div className="drop d2" />
      <div className="drop d3" />

      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size,
            animation: `float-${["med", "fast", "slow", "med", "fast", "slow"][i % 6]} ${b.dur}s ease-in-out ${b.delay}s infinite`,
          }}
        />
      ))}

      <CowLogo className="mascot" />
    </div>
  );
}
