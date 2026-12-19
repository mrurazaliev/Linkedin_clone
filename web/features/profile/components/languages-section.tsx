"use client";

import { useActionState } from "react";
import type { Language } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { CloseIcon } from "@/shared/ui/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Input } from "@/shared/ui/input";
import { addLanguage, deleteLanguage } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// the same levels as LinkedIn (and as LANGUAGE_LEVELS on the server)
const LEVELS = ["Elementary", "Limited working", "Professional working", "Full professional", "Native or bilingual"];

// "Languages": name in bold, the level in grey under it. On my profile each row has an ×, and a form adds one
export function LanguagesSection({ languages, isMe }: { languages: Language[]; isMe: boolean }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(addLanguage, null);
  if (!isMe && !languages.length) return null;
  const errors = state?.errors ?? {};

  return (
    <Card id="languages" className="scroll-mt-20 p-4 sm:p-6">
      <CardTitle>{t("Languages")}</CardTitle>

      {languages.length ? (
        <ul className="mt-1 divide-y">
          {languages.map((language) => (
            <li key={language.id} className="flex items-center justify-between py-3">
              <span>
                <span className="block text-base font-semibold">{language.name}</span>
                <span className="block text-muted-foreground">{language.level} proficiency</span>
              </span>
              {isMe && (
                <form action={deleteLanguage.bind(null, language.id)}>
                  <button type="submit" aria-label={`Remove ${language.name}`} className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
                    <CloseIcon className="size-5" />
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">No languages yet. Add the ones you speak below.</p>
      )}

      {isMe && (
        // key: a new form after each save, so the fields are empty again
        <form action={formAction} key={languages.length} className="mt-4 space-y-1">
          <div className="flex flex-wrap gap-2">
            <Input name="name" placeholder="Language, e.g. English" required maxLength={40} defaultValue={state?.values?.name}
              aria-label={t("Language")} aria-invalid={Boolean(errors.name)} className="h-9 max-w-48" />
            <Select name="level" defaultValue={state?.values?.level ?? "Professional working"}>
              <SelectTrigger size="sm" aria-label="Proficiency" className="w-auto min-w-48"><SelectValue /></SelectTrigger>
              <SelectContent>{LEVELS.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent>
            </Select>
            <Button type="submit" variant="outline" disabled={pending}>Add</Button>
          </div>
          {(errors.name || errors.level) && <p className="text-sm font-semibold text-danger" role="alert">{errors.name ?? errors.level}</p>}
        </form>
      )}
    </Card>
  );
}
