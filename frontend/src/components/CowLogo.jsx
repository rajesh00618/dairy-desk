export default function CowLogo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dropFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cfe6ff" />
        </linearGradient>
        <linearGradient id="hornGold" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#d9bd86" />
          <stop offset="100%" stopColor="#bf965e" />
        </linearGradient>
      </defs>

      {/* horns */}
      <path d="M26 14 C24 8 25 3 28.5 1 C29.5 5 29.5 9 28.5 14 Z" fill="url(#hornGold)" />
      <path d="M38 14 C40 8 39 3 35.5 1 C34.5 5 34.5 9 35.5 14 Z" fill="url(#hornGold)" />

      {/* milk drop */}
      <path
        d="M32 6 C38 14 45 24 45 34 C45 43 39 50 32 50 C25 50 19 43 19 34 C19 24 26 14 32 6 Z"
        fill="url(#dropFill)"
        stroke="#0b6bd6"
        strokeOpacity="0.25"
        strokeWidth="1.2"
      />

      {/* glass highlight */}
      <ellipse cx="26.5" cy="30" rx="3.6" ry="7" transform="rotate(-18 26.5 30)" fill="#ffffff" opacity="0.9" />
    </svg>
  );
}
