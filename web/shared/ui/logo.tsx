import { cn } from "@/shared/lib/utils";

// our own mark (not LinkedIn's logo): blue rounded square with "Lc" for Linkedin_clone
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-lg font-bold tracking-tight text-white", className)} aria-label="Linkedin_clone">
      Lc
    </span>
  );
}
