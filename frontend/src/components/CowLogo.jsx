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

      {/* tail */}
      <path d="M15.5 29 C12 30.5 10 33 9.5 35.5 C9.2 37 10 38 11 38 Z" fill="url(#cowBody)" />
      <ellipse cx="9.8" cy="38.5" rx="2.1" ry="3" fill="url(#cowBody)" />

      {/* body silhouette */}
      <ellipse cx="16" cy="31" rx="5.5" ry="5.5" fill="url(#cowBody)" />
      <ellipse cx="27" cy="31" rx="12.5" ry="6.3" fill="url(#cowBody)" />
      <ellipse cx="38.5" cy="31.5" rx="5.5" ry="6.2" fill="url(#cowBody)" />
      <ellipse cx="43.5" cy="25" rx="4.3" ry="6.8" transform="rotate(-32 43.5 25)" fill="url(#cowBody)" />
      <ellipse cx="48.5" cy="19" rx="5.6" ry="4.2" fill="url(#cowBody)" />
      <ellipse cx="54.5" cy="23.5" rx="3.5" ry="2.8" fill="url(#cowBody)" />

      {/* dewlap */}
      <path d="M41 35 C43 38 45.5 40 47 39 C47.5 37.5 46.5 36.5 45 35.5 C43.7 34.8 42.3 34.6 41 35 Z" fill="url(#cowBody)" />
      {/* ear */}
      <path d="M44.5 20 C42.5 20 41.5 22 42 24 C42.6 25.5 44 25 45 23.5 Z" fill="url(#cowBody)" />

      {/* udder */}
      <ellipse cx="31.5" cy="38.5" rx="4.5" ry="2.4" fill="url(#cowBody)" />

      {/* legs */}
      <path d="M21.5 35 L21.5 50 Q21.5 52 23 52 Q24.5 52 24.5 50 L24.5 35 Z" fill="url(#cowBody)" />
      <path d="M25.5 35.5 L25.5 49 Q25.5 51 27 51 Q28.5 51 28.5 49 L28.5 35.5 Z" fill="url(#cowBody)" />
      <path d="M40.5 35.5 L40.5 49 Q40.5 51 42 51 Q43.5 51 43.5 49 L43.5 35.5 Z" fill="url(#cowBody)" />
      <path d="M44.3 35 L44.3 50 Q44.3 52 45.8 52 Q47.3 52 47.3 50 L47.3 35 Z" fill="url(#cowBody)" />

      {/* horns */}
      <path d="M47 16.5 C46.5 13 47.3 10.5 49 9 C50 11.5 50.3 14 49.5 16.5 Z" fill="url(#hornGold)" />
      <path d="M51.5 15.5 C51 12 51.8 9.5 53.5 8 C54.5 10.5 54.8 13 54 15.5 Z" fill="url(#hornGold)" />

      {/* nostril */}
      <ellipse cx="56.4" cy="24.6" rx="1" ry="1.1" fill="#0b6bd6" opacity="0.55" />
    </svg>
  );
}
