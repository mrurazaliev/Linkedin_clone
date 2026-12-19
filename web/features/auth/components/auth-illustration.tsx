// The picture next to the sign-in form: people joined into a network around a laptop.
// Our own drawing in the brand colours (LinkedIn has a photo-like illustration in the same spot).
export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 400" className={className} role="img" aria-label="People connected in a network">
      {/* soft background shape */}
      <path d="M60 220c0-96 78-174 190-174s210 70 210 170-86 160-200 160S60 316 60 220Z" fill="#e8f3ff" />
      {/* the lines between people */}
      <g stroke="#9cc4ef" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M130 130 260 200" />
        <path d="M390 120 260 200" />
        <path d="M110 290 260 200" />
        <path d="M410 300 260 200" />
        <path d="M130 130 390 120" strokeDasharray="2 10" />
        <path d="M110 290 410 300" strokeDasharray="2 10" />
      </g>
      {/* laptop in the middle */}
      <g>
        <rect x="200" y="160" width="120" height="78" rx="8" fill="#0a66c2" />
        <rect x="209" y="169" width="102" height="60" rx="4" fill="#fff" />
        <rect x="218" y="178" width="40" height="6" rx="3" fill="#0a66c2" />
        <rect x="218" y="190" width="80" height="5" rx="2.5" fill="#d0e2f5" />
        <rect x="218" y="200" width="66" height="5" rx="2.5" fill="#d0e2f5" />
        <rect x="218" y="210" width="72" height="5" rx="2.5" fill="#d0e2f5" />
        <path d="M184 238h152l-10 14H194Z" fill="#004182" />
      </g>
      {/* four people: head + shoulders in a circle */}
      {[
        { x: 130, y: 130, c: "#f5c26b" },
        { x: 390, y: 120, c: "#7fc15e" },
        { x: 110, y: 290, c: "#e06847" },
        { x: 410, y: 300, c: "#a872e8" },
      ].map((p) => (
        <g key={`${p.x}-${p.y}`}>
          <circle cx={p.x} cy={p.y} r="36" fill="#fff" stroke="#d0e2f5" strokeWidth="3" />
          <circle cx={p.x} cy={p.y - 8} r="11" fill={p.c} />
          <path d={`M${p.x - 19} ${p.y + 22}a19 16 0 0 1 38 0`} fill={p.c} />
        </g>
      ))}
      {/* a "connected" tick on the bottom-right person */}
      <circle cx="436" cy="276" r="12" fill="#057642" />
      <path d="m430 276 4 4 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
