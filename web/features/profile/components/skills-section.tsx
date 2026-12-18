"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { Tag } from "@/shared/ui/badge";
import { Card, CardTitle } from "@/shared/ui/card";
import { CloseIcon } from "@/shared/ui/icons";
import { Input } from "@/shared/ui/input";
import { addSkill, deleteSkill } from "../actions";

// skills as grey tags; on my own profile each tag has an × and there is a field to add one
export function SkillsSection({ skills, isMe }: { skills: string[]; isMe: boolean }) {
  const [state, formAction, pending] = useActionState(addSkill, null);
  if (!isMe && !skills.length) return null;

  return (
    <Card className="p-4 sm:p-6">
      <CardTitle>Skills</CardTitle>

      {skills.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li key={skill}>
              <Tag className={isMe ? "pr-1" : undefined}>
                {skill}
                {isMe && (
                  <form action={deleteSkill.bind(null, skill)} className="flex">
                    <button type="submit" aria-label={`Remove ${skill}`} className="rounded-full p-1 hover:bg-black/10">
                      <CloseIcon className="size-3.5" />
                    </button>
                  </form>
                )}
              </Tag>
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
