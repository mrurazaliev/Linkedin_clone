"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { CloseIcon } from "@/shared/ui/icons";
import { Input } from "@/shared/ui/input";
import { addSkill, deleteSkill } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// skills as rows with a line between them, like LinkedIn; on my own profile each row has an × and there is a field to add one
export function SkillsSection({ skills, isMe }: { skills: string[]; isMe: boolean }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(addSkill, null);
  if (!isMe && !skills.length) return null;

  return (
    <Card id="skills" className="scroll-mt-20 p-4 sm:p-6">
      <CardTitle>{t("Skills")}</CardTitle>

      {skills.length ? (
        <ul className="mt-1 divide-y">
          {skills.map((skill) => (
            <li key={skill} className="flex items-center justify-between py-3">
              <span className="text-base font-semibold">{skill}</span>
              {isMe && (
                <form action={deleteSkill.bind(null, skill)}>
                  <button type="submit" aria-label={`Remove ${skill}`} className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
                    <CloseIcon className="size-5" />
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">No skills yet. Add the first one below.</p>
      )}

      {isMe && (
        // key: a new form after each save, so the field is empty again
        <form action={formAction} key={skills.length} className="mt-4">
          <div className="flex gap-2">
            <Input name="skill" placeholder="Add a skill, e.g. React" required maxLength={40} defaultValue={state?.values?.skill} aria-invalid={Boolean(state?.message)} className="h-8 max-w-xs" />
            <Button type="submit" variant="outline" disabled={pending}>Add</Button>
          </div>
          {state?.message && <p className="mt-1 text-sm font-semibold text-danger" role="alert">{state.message}</p>}
        </form>
      )}
    </Card>
  );
}
