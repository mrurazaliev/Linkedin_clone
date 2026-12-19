import type { Reaction } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";

// LinkedIn's six reactions in the popup's order. The pictures are our own SVGs drawn in LinkedIn's style:
// a coloured circle with a light drawing and a dark outline. text = the label colour after I reacted with it
export const REACTIONS: { type: Reaction; label: string; text: string }[] = [
  { type: "like", label: "Like", text: "text-[#378fe9]" },
  { type: "celebrate", label: "Celebrate", text: "text-[#44712e]" },
  { type: "support", label: "Support", text: "text-[#715e86]" },
  { type: "love", label: "Love", text: "text-[#b24020]" },
  { type: "insightful", label: "Insightful", text: "text-[#915907]" },
  { type: "funny", label: "Funny", text: "text-[#1a707e]" },
];

export function reactionInfo(type: Reaction) {
  return REACTIONS.find((r) => r.type === type) ?? REACTIONS[0];
}

// circle colour, drawing colour and outline colour of each reaction
const COLORS: Record<Reaction, { circle: string; fill: string; line: string }> = {
  like: { circle: "#378fe9", fill: "#d0e8ff", line: "#004182" },
  celebrate: { circle: "#6dae4f", fill: "#dff3d3", line: "#1d4312" },
  support: { circle: "#bba9d1", fill: "#fce2ba", line: "#3f2f52" },
  love: { circle: "#df704d", fill: "#fff3f0", line: "#77280c" },
  insightful: { circle: "#f5bb5c", fill: "#fff8e6", line: "#5d3b01" },
  funny: { circle: "#44bfd3", fill: "#d5f2f7", line: "#0d4c57" },
};

// the drawing inside the circle, on a 24×24 grid
function Drawing({ type, fill }: { type: Reaction; fill: string }) {
  switch (type) {
    case "like": // a thumb up
      return <path d="M8.5 11.5v6.5h-2.5v-6.5zM8.5 11.5l2.8-4.6c.5-.9 1.9-.6 1.9.5l-.4 3h3.6c.9 0 1.5.8 1.3 1.6l-1 4.6c-.2.8-.8 1.4-1.6 1.4H8.5" fill={fill} />;
    case "celebrate": { // two clapping hands, one behind the other
      const hand = "M8 18.5v-6a1 1 0 0 1 2 0V9.5a1 1 0 0 1 2 0V9a1 1 0 0 1 2 0v.5a1 1 0 0 1 2 0v5c0 2.2-1.8 4-4 4z";
      return (
        <>
          <path d={hand} fill={fill} transform="rotate(-22 12 14) translate(-2.2 0)" />
          <path d={hand} fill={fill} transform="rotate(14 12 14) translate(1.6 0.4)" />
          <path d="M8.5 5.5 8 4M11.5 4.8V3.5M14.5 5.5l.6-1.3" fill="none" />
        </>
      );
    }
    case "support": // a heart over an open hand
      return (
        <>
          <path d="M12 11.5c-1.6-1.2-3-2.2-3-3.6 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.4-3 3.6z" fill="#f08068" />
          <path d="M4.5 15.5l3-1.5c.8-.4 1.7-.4 2.5 0l2 1h2.5c.6 0 1 .4 1 1s-.4 1-1 1H11l3.5.2 3.8-2.4c.5-.3 1.2-.2 1.5.3.3.5.2 1.1-.3 1.4l-4.5 3c-.5.3-1 .5-1.6.5H9l-4.5-1.5z" fill={fill} />
        </>
      );
    case "love": // a heart
      return <path d="M12 18.5c-3.4-2.5-6.2-4.6-6.2-7.6 0-1.9 1.5-3.4 3.3-3.4 1.2 0 2.3.6 2.9 1.6.6-1 1.7-1.6 2.9-1.6 1.8 0 3.3 1.5 3.3 3.4 0 3-2.8 5.1-6.2 7.6z" fill={fill} />;
    case "insightful": // a light bulb with rays
      return (
        <>
          <path d="M12 6.5c-2.4 0-4.2 1.9-4.2 4.2 0 1.5.8 2.6 1.7 3.4.5.5.8 1.1.8 1.8v.6h3.4v-.6c0-.7.3-1.3.8-1.8.9-.8 1.7-1.9 1.7-3.4 0-2.3-1.8-4.2-4.2-4.2z" fill={fill} />
          <path d="M10.3 18.5h3.4M11 20h2M12 3.5v1M6.5 6l.8.8M17.5 6l-.8.8M4.5 11h1M18.5 11h1" fill="none" />
        </>
      );
    case "funny": // a laughing face
      return (
        <>
          <circle cx="12" cy="12" r="6.8" fill={fill} />
          <path d="M8.8 10.6c.4-.7 1.4-.7 1.8 0M13.4 10.6c.4-.7 1.4-.7 1.8 0" fill="none" />
          <path d="M8.6 13h6.8c0 1.9-1.5 3.4-3.4 3.4s-3.4-1.5-3.4-3.4z" fill="#fff" />
        </>
      );
  }
}

// one reaction as a round icon, size in px (16–18 by the count, 44 in the popup)
export function ReactionIcon({ type, size = 18, className }: { type: Reaction; size?: number; className?: string }) {
  const color = COLORS[type];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={cn("shrink-0 rounded-full", className)} aria-hidden
      stroke={color.line} strokeWidth={1.1} strokeLinejoin="round" strokeLinecap="round">
      <circle cx="12" cy="12" r="12" fill={color.circle} stroke="none" />
      <Drawing type={type} fill={color.fill} />
    </svg>
  );
}

// the white pill over the Like button: six big icons that grow on hover, the name above the one under the mouse
export function ReactionPicker({ onPick }: { onPick: (type: Reaction) => void }) {
  return (
    <div role="menu" aria-label="Reactions"
      className="absolute bottom-full left-0 z-20 mb-1 flex gap-1 rounded-full bg-card p-1.5 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]">
      {REACTIONS.map((r) => (
        <button key={r.type} type="button" role="menuitem" onClick={() => onPick(r.type)} aria-label={r.label}
          className="group relative transition-transform duration-150 hover:-translate-y-1.5 hover:scale-125 motion-reduce:transition-none">
          <ReactionIcon type={r.type} size={44} />
          <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-full bg-black/75 px-2 py-0.5 text-xs whitespace-nowrap text-white group-hover:block">
            {r.label}
          </span>
        </button>
      ))}
    </div>
  );
}
