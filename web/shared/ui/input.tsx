import { cn } from "@/shared/lib/utils";

// shadcn/ui's input look in LinkedIn colours: soft grey border, blue border and halo on focus
const field =
  "w-full min-w-0 rounded-lg border border-black/30 bg-white px-3 text-base shadow-xs outline-none transition-[color,box-shadow,border-color] placeholder:text-black/40 hover:border-black/60 focus:border-primary focus:ring-[3px] focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-danger aria-invalid:ring-danger/20";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(field, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(field, "min-h-24 py-2", className)} {...props} />;
}

// label + input + the error under it (ТЗ 3.1: "понятные ошибки под полями")
export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-black/75">{label}</span>
      {children}
      {error && <span className="block text-sm font-semibold text-danger">{error}</span>}
    </label>
  );
}
