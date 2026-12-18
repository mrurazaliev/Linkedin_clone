import { cn } from "@/shared/lib/utils";

// white block with a thin border: every section of every page sits in one
export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("rounded-lg bg-card ring-1 ring-border", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-xl font-semibold", className)} {...props} />;
}
