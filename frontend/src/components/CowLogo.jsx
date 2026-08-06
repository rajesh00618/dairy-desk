export default function CowLogo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cowBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e6edf5" />
        </linearGradient>
        <linearGradient id="hornGold" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#d9bd86" />
          <stop offset="100%" stopColor="#bf965e" />
        </linearGradient>
      </defs>

      {/* horns */}
      <path d="M26.5 16 C24 9 26.5 4 30 2 C30.5 6 31 10 31 15.5 Z" fill="url(#hornGold)" />
      <path d="M37.5 16 C40 9 37.5 4 34 2 C33.5 6 33 10 33 15.5 Z" fill="url(#hornGold)" />

      {/* ears */}
      <path d="M21.5 27 C12.5 24 8.5 27.5 8.5 32.5 C8.5 37.5 14.5 39.5 21.5 35 Z" fill="url(#cowBody)" />
      <path d="M42.5 27 C51.5 24 55.5 27.5 55.5 32.5 C55.5 37.5 49.5 39.5 42.5 35 Z" fill="url(#cowBody)" />

      {/* head */}
      <path d="M22 40 C21 26 25 18.5 32 18.5 C39 18.5 43 26 42 40 C42 46.5 37.5 50.5 32 50.5 C26.5 50.5 22 46.5 22 40 Z" fill="url(#cowBody)" />

      {/* eyes */}
      <path d="M21.5 29.5 C24 31.5 27 31.5 29.5 29.5" fill="none" stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M34.5 29.5 C37 31.5 40 31.5 42.5 29.5" fill="none" stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />

      {/* muzzle */}
      <ellipse cx="32" cy="43.5" rx="8" ry="5.5" fill="#e9dfc8" />
      <circle cx="29.3" cy="44" r="0.85" fill="#0b6bd6" opacity="0.5" />
      <circle cx="34.7" cy="44" r="0.85" fill="#0b6bd6" opacity="0.5" />
    </svg>
  );
}
