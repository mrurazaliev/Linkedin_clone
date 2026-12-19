"use client";

import { useRef } from "react";
import { LANGS, type Lang } from "@/shared/lib/i18n";
import { setLanguage } from "../actions";
import { cn } from "@/shared/lib/utils";

// LinkedIn's language box: picking one saves it at once (the form sends itself on change)
// compact: the small box in the landing page footer
export function LanguageForm({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={setLanguage}>
      <select name="lang" defaultValue={lang} onChange={() => form.current?.requestSubmit()} aria-label="Language"
        className={cn("w-full rounded border border-black/60 bg-card px-3", compact ? "h-9 text-sm" : "mt-6 h-12 max-w-md text-base")}>
        {LANGS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </form>
  );
}
