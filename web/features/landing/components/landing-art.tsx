// Our own flat drawings for the landing page, in Linkup's colours (LinkedIn has its own artwork in the same spots).
// Plain SVG shapes, no picture files, so they stay sharp and light.

const SKIN = "#c68a62";
const SKIN_DARK = "#8d5a3b";
const BLUE = "#0a66c2";
const NAVY = "#004182";
const SOFT = "#e8f3ff";
const SAND = "#f3e3c3";

// hero: a person working on a laptop in a cosy corner with shelves, a plant and a lamp
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="A person working on a laptop">
      <circle cx="300" cy="230" r="200" fill={SOFT} />
      {/* shelves with books and a plant */}
      <rect x="360" y="70" width="150" height="10" rx="3" fill={SAND} />
      <rect x="360" y="150" width="150" height="10" rx="3" fill={SAND} />
      <rect x="372" y="34" width="14" height="36" rx="2" fill="#e06847" />
      <rect x="390" y="40" width="12" height="30" rx="2" fill="#f5c26b" />
      <rect x="406" y="30" width="16" height="40" rx="2" fill={NAVY} />
      <circle cx="470" cy="52" r="18" fill="#7fc15e" />
      <rect x="460" y="56" width="20" height="14" rx="3" fill="#b5653f" />
      <rect x="380" y="112" width="40" height="38" rx="4" fill="#fff" stroke={SAND} strokeWidth="3" />
      <path d="m386 140 10-12 8 8 6-6 6 10z" fill="#7fc15e" />
      <rect x="440" y="118" width="12" height="32" rx="2" fill="#a872e8" />
      <rect x="456" y="124" width="12" height="26" rx="2" fill={BLUE} />
      {/* lamp */}
      <path d="M150 120h40l-10-30h-20z" fill="#f5c26b" />
      <rect x="168" y="120" width="4" height="110" fill={NAVY} />
      {/* armchair */}
      <path d="M150 260c0-40 30-60 70-60h80c40 0 60 30 60 60v90H150z" fill={BLUE} />
      <rect x="140" y="330" width="240" height="40" rx="16" fill={NAVY} />
      <rect x="160" y="370" width="10" height="40" fill={NAVY} />
      <rect x="350" y="370" width="10" height="40" fill={NAVY} />
      {/* the person */}
      <circle cx="270" cy="150" r="30" fill={SKIN} />
      <path d="M240 145c0-22 14-36 32-36 20 0 30 14 30 30-10-8-26-12-40-6-8 3-16 8-22 12z" fill="#2f2a26" />
      <path d="M225 290c0-60 20-100 50-100s45 30 50 80l5 40H225z" fill="#057642" />
      <path d="M230 320h160l-10 30H240z" fill="#2f2a26" />
      <rect x="380" y="330" width="40" height="70" rx="6" fill="#2f2a26" />
      <path d="M385 400h50v12h-50z" fill="#2f2a26" />
      {/* laptop on the knees */}
      <path d="M270 262h110l-18 56H252z" fill="#cfd8e3" />
      <path d="M252 318h120v8H252z" fill="#9aa8b8" />
      <circle cx="316" cy="290" r="6" fill="#fff" />
      {/* arm */}
      <path d="M300 220c30 20 40 50 30 70" stroke={SKIN_DARK} strokeWidth="18" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// "Connect with people who can help": two people giving a high five
export function ConnectArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 220" className={className} role="img" aria-label="Two people giving a high five">
      <ellipse cx="150" cy="200" rx="120" ry="12" fill={SOFT} />
      <circle cx="240" cy="70" r="40" fill="#7fc15e" opacity=".5" />
      <rect x="236" y="100" width="8" height="90" fill="#4f8a3a" />
      {/* left person */}
      <circle cx="95" cy="60" r="18" fill={SKIN} />
      <path d="M78 58c0-14 8-22 18-22s18 8 18 18c-12-4-24-2-36 4z" fill="#2f2a26" />
      <path d="M70 140c0-40 10-62 26-62s26 22 26 62z" fill="#e06847" />
      <path d="M110 92 140 40" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
      <path d="M72 140h50l-6 55h-12l-6-40-6 40H80z" fill={NAVY} />
      {/* right person */}
      <circle cx="190" cy="66" r="18" fill={SKIN_DARK} />
      <path d="M172 64c0-14 8-24 18-24s18 10 18 20c-6-6-20-8-36 4z" fill="#f5c26b" />
      <path d="M166 146c0-40 10-62 26-62s26 22 26 62z" fill="#f5c26b" />
      <path d="M176 96 150 42" stroke={SKIN_DARK} strokeWidth="11" strokeLinecap="round" />
      <path d="M168 146h50l-6 50h-12l-6-36-6 36h-14z" fill={BLUE} />
      {/* the clap */}
      <path d="M140 22v-8M154 24l6-6M128 26l-6-6" stroke="#f5c26b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// "Learn the skills you need": a person at a desk with a big screen and a book
export function LearnArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 220" className={className} role="img" aria-label="A person learning at a desk">
      <ellipse cx="150" cy="200" rx="120" ry="12" fill={SOFT} />
      <rect x="150" y="30" width="110" height="74" rx="6" fill={NAVY} />
      <rect x="158" y="38" width="94" height="58" rx="3" fill="#fff" />
      <path d="m196 56 22 11-22 11z" fill={BLUE} />
      <rect x="198" y="104" width="14" height="20" fill={NAVY} />
      <rect x="120" y="124" width="160" height="10" rx="3" fill={SAND} />
      <rect x="130" y="134" width="8" height="62" fill={SAND} />
      <rect x="262" y="134" width="8" height="62" fill={SAND} />
      <rect x="226" y="112" width="30" height="12" rx="2" fill="#e06847" />
      {/* the person on a chair */}
      <circle cx="96" cy="62" r="18" fill={SKIN} />
      <path d="M78 60c0-14 8-22 18-22s18 8 18 18c-12-4-24-2-36 4z" fill="#5a3a2a" />
      <path d="M72 146c0-44 10-66 26-66s28 22 28 50z" fill="#a872e8" />
      <path d="M112 106c16 4 26 10 34 18" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <path d="M74 146h64v12H74z" fill={NAVY} />
      <path d="M126 158v38" stroke={NAVY} strokeWidth="10" strokeLinecap="round" />
      <rect x="60" y="150" width="56" height="8" rx="3" fill="#2f2a26" />
      <rect x="84" y="158" width="6" height="40" fill="#2f2a26" />
    </svg>
  );
}

// the "Join your colleagues" banner: a small city street in the brand blues
export function CityArt({ className }: { className?: string }) {
  const towers = [
    [0, 90, 70], [80, 50, 60], [150, 110, 80], [240, 70, 50], [300, 30, 90], [400, 80, 70],
    [480, 40, 60], [550, 100, 80], [640, 60, 70], [720, 20, 90], [820, 90, 60], [890, 50, 70],
  ];
  return (
    <svg viewBox="0 0 960 220" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <rect width="960" height="220" fill={SOFT} />
      {towers.map(([x, y, w], i) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={220 - y} fill={i % 3 === 0 ? "#bcd7f3" : i % 3 === 1 ? "#9cc4ef" : "#d6e6f7"} />
          {Array.from({ length: Math.floor((200 - y) / 26) }, (_, row) => (
            <rect key={row} x={x + 10} y={y + 14 + row * 26} width={w - 20} height="8" rx="2" fill="#fff" opacity=".6" />
          ))}
        </g>
      ))}
      <rect y="190" width="960" height="30" fill="#cfd8e3" />
      {/* little people on the street */}
      {[60, 200, 330, 470, 610, 760, 880].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="168" r="6" fill={i % 2 ? SKIN : SKIN_DARK} />
          <rect x={x - 6} y="175" width="12" height="18" rx="4" fill={[BLUE, "#e06847", "#057642", "#f5c26b", "#a872e8"][i % 5]} />
        </g>
      ))}
    </svg>
  );
}
