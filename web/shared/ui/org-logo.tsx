import { cn } from "@/shared/lib/utils";

const COLORS = ["#0a66c2", "#057642", "#b24020", "#5f3fb0", "#0f7b8a", "#c37d16", "#a8325e", "#2d4a8a"];

function letters(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
}

function colorFor(name: string) {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

export function OrgLogo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-md text-base font-bold tracking-tight text-white", className)}
      style={{ background: colorFor(name) }} aria-hidden>
      {letters(name)}
    </span>
  );
}
