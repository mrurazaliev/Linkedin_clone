import { cn } from "@/shared/lib/utils";

// grey block in the shape of the real content while it loads
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-black/8", className)} />;
}
