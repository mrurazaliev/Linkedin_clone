import { cn } from "@/shared/lib/utils";

const field =
  "w-full rounded-md border border-black/60 bg-white px-3 text-base outline-none transition placeholder:text-muted-foreground hover:border-black focus:border-primary focus:ring-1 focus:ring-primary aria-invalid:border-danger";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(field, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(field, "min-h-24 py-2", className)} {...props} />;
}

// label + input + the error under it (ТЗ 3.1: "понятные ошибки под полями")
export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
      {error && <span className="block text-sm font-semibold text-danger">{error}</span>}
    </label>
  );
}
