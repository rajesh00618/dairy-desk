export default function CowLogo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cowHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1f5f9" />
        </linearGradient>
        <linearGradient id="cowMuzzle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="100%" stopColor="#f9a8d4" />
        </linearGradient>
      </defs>

      {/* horns */}
      <path d="M16 21 Q7 13 5 4 Q16 7 21 17 Z" fill="#f2d8a0" stroke="#d4b87a" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M48 21 Q57 13 59 4 Q48 7 43 17 Z" fill="#f2d8a0" stroke="#d4b87a" strokeWidth="1.4" strokeLinejoin="round" />

      {/* ears */}
      <path d="M15 30 Q4 25 2 34 Q7 41 16 39 Z" fill="#fda4af" stroke="#9f1239" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M49 30 Q60 25 62 34 Q57 41 48 39 Z" fill="#fda4af" stroke="#9f1239" strokeWidth="1.6" strokeLinejoin="round" />

      {/* head */}
      <path
        d="M18 23 Q32 12 46 23 L50 37 Q50 54 32 55 Q14 54 14 37 Z"
        fill="url(#cowHead)"
        stroke="#334155"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* forelock */}
      <path d="M26 17 Q32 10 38 17 Q34 14 32 14 Q30 14 26 17 Z" fill="#7c4a1e" />

      {/* spots */}
      <path d="M19 25 Q23 17 29 23 Q27 31 19 25 Z" fill="#7c4a1e" />
      <path d="M45 25 Q41 17 35 23 Q37 31 45 25 Z" fill="#7c4a1e" />
      <ellipse cx="22" cy="45" rx="5" ry="4" fill="#7c4a1e" opacity="0.9" />

      {/* eyes */}
      <circle cx="24" cy="34" r="4" fill="#1e293b" />
      <circle cx="40" cy="34" r="4" fill="#1e293b" />
      <circle cx="25.2" cy="32.8" r="1.5" fill="#ffffff" />
      <circle cx="41.2" cy="32.8" r="1.5" fill="#ffffff" />

      {/* muzzle */}
      <ellipse cx="32" cy="46" rx="9.5" ry="7.5" fill="url(#cowMuzzle)" stroke="#9f1239" strokeWidth="1.6" />
      <circle cx="28.6" cy="46" r="1.4" fill="#9f1239" />
      <circle cx="35.4" cy="46" r="1.4" fill="#9f1239" />
      <path d="M27 50.5 Q32 53.5 37 50.5" fill="none" stroke="#9f1239" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
