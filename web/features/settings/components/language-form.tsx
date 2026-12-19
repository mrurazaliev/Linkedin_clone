"use client";

import { useRef } from "react";
import { LANGS, type Lang } from "@/shared/lib/i18n";
import { setLanguage } from "../actions";

// LinkedIn's language box: picking one saves it at once (the form sends itself on change)
export function LanguageForm({ lang }: { lang: Lang }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={setLanguage}>
      <select name="lang" defaultValue={lang} onChange={() => form.current?.requestSubmit()} aria-label="Language"
        className="mt-6 h-12 w-full max-w-md rounded border border-black/60 bg-card px-3 text-base">
        {LANGS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </form>
  );
}
