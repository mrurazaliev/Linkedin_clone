"use client";

import { useActionState, useState } from "react";
import type { Education, FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { PlusIcon } from "@/shared/ui/icons";
import { Field, Input } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { addEducation, deleteEducation } from "../actions";
import { DeleteButton } from "./delete-button";
import { useT } from "@/shared/lib/i18n-client";

// schools with years; on my own profile: + to add, a bin to delete (the ТЗ has no edit here)
export function EducationSection({ items, isMe }: { items: Education[]; isMe: boolean }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  if (!isMe && !items.length) return null;

  return (
    <Card id="education" className="scroll-mt-20 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <CardTitle>{t("Education")}</CardTitle>
        {isMe && (
          <Button variant="ghost" size="icon" aria-label="Add education" onClick={() => setAdding(true)}>
            <PlusIcon className="size-6" />
          </Button>
        )}
      </div>

      {!items.length && <p className="mt-2 text-muted-foreground">Add your school or university with the + button.</p>}

      <ul className="mt-2 divide-y">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 py-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded bg-muted text-lg font-semibold text-muted-foreground" aria-hidden>
              {item.school[0]?.toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold">{item.school}</h3>
              <p>{item.field}</p>
              <p className="text-muted-foreground">{item.from} – {item.to}</p>
            </div>
            {isMe && <DeleteButton label={`Delete ${item.school}`} action={deleteEducation.bind(null, item.id)} />}
          </li>
        ))}
      </ul>

      {adding && <EducationModal onClose={() => setAdding(false)} />}
    </Card>
  );
}

function EducationModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await addEducation(prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};

  return (
    <Modal title="Add education" onClose={onClose}>
      <form action={formAction} className="space-y-4">
        <Field label="School*" error={errors.school}>
          <Input name="school" defaultValue={values.school} placeholder="Tajik National University" required aria-invalid={Boolean(errors.school)} />
        </Field>
        <Field label="Field of study*" error={errors.field}>
          <Input name="field" defaultValue={values.field} placeholder="Computer Science" required aria-invalid={Boolean(errors.field)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start year*" error={errors.from}>
            <Input name="from" type="number" min={1950} max={2100} defaultValue={values.from} required aria-invalid={Boolean(errors.from)} />
          </Field>
          <Field label="End year (or expected)*" error={errors.to}>
            <Input name="to" type="number" min={1950} max={2100} defaultValue={values.to} required aria-invalid={Boolean(errors.to)} />
          </Field>
        </div>

        {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}

        <div className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </Modal>
  );
}
