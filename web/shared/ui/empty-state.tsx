import Link from "next/link";

// a list with nothing in it: grey text and, if given, one outlined button that says what to do next
export function EmptyState({ text, action }: { text: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <p className="text-muted-foreground">{text}</p>
      {action && <Link href={action.href} className="rounded-full border border-primary px-4 py-1.5 font-semibold text-primary hover:bg-primary-soft">{action.label}</Link>}
    </div>
  );
}
