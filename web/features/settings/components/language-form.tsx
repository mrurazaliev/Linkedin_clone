"use client";

import { useTransition } from "react";
import { LANGS, type Lang } from "@/shared/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { setLanguage } from "../actions";
import { cn } from "@/shared/lib/utils";

// LinkedIn's language box: picking one saves it at once
// compact: the small box in the landing page footer
export function LanguageForm({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const [pending, startTransition] = useTransition();

  function change(value: string) {
    const formData = new FormData();
    formData.set("lang", value);
    startTransition(() => setLanguage(formData));
  }

  return (
    <Select defaultValue={lang} onValueChange={change} disabled={pending}>
      <SelectTrigger aria-label="Language" size={compact ? "sm" : "default"} className={cn(!compact && "mt-6 max-w-md")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LANGS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
