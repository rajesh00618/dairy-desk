export default function CowLogo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cowHorn" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#d9bd86" />
          <stop offset="100%" stopColor="#bf965e" />
        </linearGradient>
        <linearGradient id="cowHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdfaf2" />
          <stop offset="100%" stopColor="#f3ead6" />
        </linearGradient>
      </defs>

      {/* ears */}
      <path d="M19 24 C14 20 9.5 22 9.5 27 C9.5 31 14 32.5 18 29 C19.2 27.8 19.6 25.6 19 24 Z" fill="#e9dfc8" />
      <path d="M45 24 C50 20 54.5 22 54.5 27 C54.5 31 50 32.5 46 29 C44.8 27.8 44.4 25.6 45 24 Z" fill="#e9dfc8" />

      {/* horns */}
      <path d="M26 12 C25.5 6 27 2.5 29 1 C30 5 30 9 28.5 13 Z" fill="url(#cowHorn)" />
      <path d="M38 12 C38.5 6 37 2.5 35 1 C34 5 34 9 35.5 13 Z" fill="url(#cowHorn)" />

      {/* head */}
      <path
        d="M32 10 C39 10 44.5 14 45.5 21 C46 25 43.4 27 43 30 C42.5 34.5 38.8 38.5 32 40 C25.2 38.5 21.5 34.5 21 30 C20.6 27 18 25 18.5 21 C19.5 14 25 10 32 10 Z"
        fill="url(#cowHead)"
      />
    </svg>
  );
}
