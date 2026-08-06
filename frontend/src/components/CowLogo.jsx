export default function CowLogo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cowBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id="hornGold" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#d9bd86" />
          <stop offset="100%" stopColor="#bf965e" />
        </linearGradient>
      </defs>

      {/* ears */}
      <path d="M17 25 C11 21 7 24 7 28 C7 32.5 11 35 16.5 31.5 Z" fill="url(#cowBody)" />
      <path d="M16.5 26.5 C13 24 10.5 25.5 10.5 28 C10.5 30.5 13 31.5 16 30 Z" fill="#e9dfc8" />
      <path d="M47 25 C53 21 57 24 57 28 C57 32.5 53 35 47.5 31.5 Z" fill="url(#cowBody)" />
      <path d="M47.5 26.5 C51 24 53.5 25.5 53.5 28 C53.5 30.5 51 31.5 48 30 Z" fill="#e9dfc8" />

      {/* horns */}
      <path d="M26.5 16 C25 10 25.5 6 29 4 C30 7.5 30.5 10.5 30 14.5 Z" fill="url(#hornGold)" />
      <path d="M37.5 16 C39 10 38.5 6 35 4 C34 7.5 33.5 10.5 34 14.5 Z" fill="url(#hornGold)" />

      {/* head */}
      <path d="M15 33 C15 19.5 19.5 15 32 15 C44.5 15 49 19.5 49 33 C49 41.5 43 48 32 48 C21 48 15 41.5 15 33 Z" fill="url(#cowBody)" />

      {/* top patch */}
      <path d="M23.5 16 C23.5 20.5 27 23.5 32 23.5 C37 23.5 40.5 20.5 40.5 16 C38.5 13.5 25.5 13.5 23.5 16 Z" fill="#e9dfc8" />

      {/* eyes */}
      <circle cx="24" cy="27.5" r="2.1" fill="#0f172a" />
      <circle cx="40" cy="27.5" r="2.1" fill="#0f172a" />
      <circle cx="24.6" cy="26.9" r="0.7" fill="#ffffff" />
      <circle cx="40.6" cy="26.9" r="0.7" fill="#ffffff" />

      {/* cheeks */}
      <circle cx="19" cy="33" r="2.2" fill="#fda4af" opacity="0.4" />
      <circle cx="45" cy="33" r="2.2" fill="#fda4af" opacity="0.4" />

      {/* muzzle */}
      <ellipse cx="32" cy="38.5" rx="9.5" ry="7" fill="#e9dfc8" />
      <circle cx="29" cy="38" r="1.3" fill="#0b6bd6" opacity="0.6" />
      <circle cx="35" cy="38" r="1.3" fill="#0b6bd6" opacity="0.6" />
      <path d="M29.5 41 C30.5 42 33.5 42 34.5 41" fill="none" stroke="#0f172a" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
