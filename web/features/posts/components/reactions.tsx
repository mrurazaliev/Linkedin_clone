import type { Reaction } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";

// LinkedIn's six reactions in the popup's order. Our own look: an emoji on a coloured circle.
// text = the colour of the button's label after I reacted with it
export const REACTIONS: { type: Reaction; label: string; emoji: string; circle: string; text: string }[] = [
  { type: "like", label: "Like", emoji: "👍", circle: "bg-[#378fe9]", text: "text-[#378fe9]" },
  { type: "celebrate", label: "Celebrate", emoji: "👏", circle: "bg-[#6dae4f]", text: "text-[#44712e]" },
  { type: "support", label: "Support", emoji: "🤝", circle: "bg-[#bba9d1]", text: "text-[#715e86]" },
  { type: "love", label: "Love", emoji: "❤️", circle: "bg-[#df704d]", text: "text-[#b24020]" },
  { type: "insightful", label: "Insightful", emoji: "💡", circle: "bg-[#f5bb5c]", text: "text-[#915907]" },
  { type: "funny", label: "Funny", emoji: "😄", circle: "bg-[#44bfd3]", text: "text-[#1a707e]" },
];

export function reactionInfo(type: Reaction) {
  return REACTIONS.find((r) => r.type === type) ?? REACTIONS[0];
}

// one reaction as a round icon, size in px (18 by the count, 48 in the popup); the emoji fills 60 % of it
export function ReactionIcon({ type, size = 18, className }: { type: Reaction; size?: number; className?: string }) {
  const info = reactionInfo(type);
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full leading-none", info.circle, className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.6) }}
      aria-hidden
    >
      {info.emoji}
    </span>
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
