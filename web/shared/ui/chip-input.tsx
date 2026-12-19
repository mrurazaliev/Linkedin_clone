"use client";

import { useState } from "react";
import { Button } from "./button";
import { CloseIcon } from "./icons";
import { Input } from "./input";
import { useT } from "@/shared/lib/i18n-client";

// a text box that turns each entry into a removable chip (Enter or the Add button); at most 5.
// The chips go to the server as several hidden fields with the same name
export function ChipInput({ label, name, chips, setChips, listId, placeholder }: {
  label: string; name: string; chips: string[]; setChips: (list: string[]) => void; listId: string; placeholder: string;
}) {
  const t = useT();
  const [draft, setDraft] = useState("");
  const full = chips.length >= 5;

  function add() {
    const value = draft.trim().slice(0, 60);
    if (value && !full && !chips.some((chip) => chip.toLowerCase() === value.toLowerCase())) setChips([...chips, value]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="flex gap-2">
          <Input value={draft} onChange={(event) => setDraft(event.target.value)} list={listId} placeholder={full ? t("You’ve chosen 5") : placeholder} disabled={full} autoComplete="off"
            onKeyDown={(event) => {
              // Enter adds a chip instead of sending the form
              if (event.key === "Enter") {
                event.preventDefault();
                add();
              }
            }} />
          <Button type="button" variant="outline" onClick={add} disabled={!draft.trim() || full}>{t("Add")}</Button>
        </div>
      </label>
      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip}>
              <input type="hidden" name={name} value={chip} />
              <button type="button" onClick={() => setChips(chips.filter((c) => c !== chip))} aria-label={`${t("Remove")} ${chip}`}
                className="flex items-center gap-1 rounded-full bg-success py-1 pr-2 pl-3 font-semibold text-white hover:bg-[#004d33]">
                {chip} <CloseIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
