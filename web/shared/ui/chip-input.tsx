"use client";

import { useState } from "react";
import { Button } from "./button";
import { CloseIcon } from "./icons";
import { Combobox } from "./combobox";
import { useT } from "@/shared/lib/i18n-client";

// a text box that turns each entry into a removable chip (Enter or the Add button); at most 5.
// The chips go to the server as several hidden fields with the same name
export function ChipInput({ label, name, chips, setChips, items, placeholder }: {
  label: string; name: string; chips: string[]; setChips: (list: string[]) => void; items: string[]; placeholder: string;
}) {
  const t = useT();
  const [draft, setDraft] = useState("");
  const full = chips.length >= 5;

  function add(text = draft) {
    const value = text.trim().slice(0, 60);
    if (value && !full && !chips.some((chip) => chip.toLowerCase() === value.toLowerCase())) setChips([...chips, value]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-1">
        <span className="text-sm font-semibold text-black/75">{label}</span>
        <div className="flex gap-2">
          <Combobox value={draft} onValueChange={setDraft} items={items.filter((item) => !chips.includes(item))} onPick={(item) => add(item)} onEnter={() => add()}
            placeholder={full ? t("You’ve chosen 5") : placeholder} disabled={full} />
          <Button type="button" variant="outline" size="md" className="h-11 shrink-0" onClick={() => add()} disabled={!draft.trim() || full}>{t("Add")}</Button>
        </div>
      </label>
      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip}>
              <input type="hidden" name={name} value={chip} />
              <button type="button" onClick={() => setChips(chips.filter((c) => c !== chip))} aria-label={`${t("Remove")} ${chip}`}
                className="flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 py-1 pr-2 pl-3 text-sm font-semibold text-success transition-colors hover:bg-success/20">
                {chip} <CloseIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
