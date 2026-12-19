import { cn } from "@/shared/lib/utils";

// Solid colours for company and school logos; the name picks one, so "Alif Tech" is always the same colour
const COLORS = ["#0a66c2", "#057642", "#b24020", "#5f3fb0", "#0f7b8a", "#c37d16", "#a8325e", "#2d4a8a"];

// "Alif Tech" -> "AT", "Uzum" -> "U"
function letters(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
}

// sum of the letter codes: a simple, stable number for picking the colour
function colorFor(name: string) {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

// A company or school has no picture in our data, so it gets a coloured square with its letters (like a logo)
export function OrgLogo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-md text-base font-bold tracking-tight text-white", className)}
      style={{ background: colorFor(name) }} aria-hidden>
      {letters(name)}
    </span>
  );
}
