import { cn } from "@/shared/lib/utils";

// Soft colour pairs for the default cover; the user's id picks one, so each person keeps the same cover
const THEMES = [
  ["#dbe7f3", "#a8c8e8", "#0a66c2"],
  ["#e3ecdf", "#b5d1a6", "#4f8a3a"],
  ["#f1e4dc", "#e0b9a3", "#b5653f"],
  ["#e7e1f1", "#c3b3e0", "#6e4bb3"],
  ["#dfeceb", "#a9d0cc", "#2f7f78"],
];

// The banner at the top of a profile card. With a picture: that picture.
// Without: our own soft wave drawing (LinkedIn shows a plain grey-blue banner there)
export function Cover({ url, seed, className }: { url?: string; seed: number; className?: string }) {
  if (url) {
    // the light blue shows while the picture loads, or if its link is broken
    return <div className={cn("bg-[#dbe7f3] bg-cover bg-center", className)} style={{ backgroundImage: `url(${JSON.stringify(url)})` }} />;
  }
  const [light, mid, dark] = THEMES[Math.abs(seed) % THEMES.length];
  return (
    <div className={cn("overflow-hidden", className)} style={{ background: light }} aria-hidden>
      <svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice" className="size-full">
        <path d="M0 140C140 90 260 170 400 130S650 60 800 100V200H0Z" fill={mid} opacity=".55" />
        <path d="M0 170C160 130 300 200 460 165S700 120 800 150V200H0Z" fill={mid} />
        <circle cx="650" cy="55" r="70" fill={mid} opacity=".35" />
        <circle cx="720" cy="40" r="22" fill={dark} opacity=".25" />
        <circle cx="120" cy="45" r="8" fill={dark} opacity=".2" />
      </svg>
    </div>
  );
}
