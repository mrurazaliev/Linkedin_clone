import { cn } from "@/shared/lib/utils";

export function CountBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span className={cn("min-w-4 rounded-full bg-badge px-1 text-center text-[11px] leading-4 font-semibold text-white", className)}>
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function Tag({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-semibold text-muted-foreground", className)} {...props} />;
}
