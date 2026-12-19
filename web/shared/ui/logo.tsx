import { APP_NAME } from "@/shared/lib/brand";
import { cn } from "@/shared/lib/utils";

// our own mark (not LinkedIn's logo): blue rounded square with "Lu" for Linkup
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-lg font-bold tracking-tight text-white", className)} aria-label={APP_NAME}>
      Lu
    </span>
  );
}
