"use client";

import { useActionState, useState } from "react";
import type { Experience, FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { PencilIcon, PlusIcon } from "@/shared/ui/icons";
import { Field, Input, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { deleteExperience, saveExperience } from "../actions";
import { DeleteButton } from "./delete-button";
import { useLang, useT } from "@/shared/lib/i18n-client";
import { OrgLogo } from "@/shared/ui/org-logo";
import { countText, translate, type Lang } from "@/shared/lib/i18n";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2024-09" -> "Sep 2024" (by hand, so the server and the browser print the same)
function monthLabel(value: string) {
  const [year, month] = value.split("-");
  return `${MONTHS[Number(month) - 1] ?? ""} ${year}`.trim();
}

// how long, LinkedIn style: "1 yr 9 mos", "4 mos". Both months count, so Mar–May is 3 mos
function duration(lang: Lang, from: string, to: string | null) {
  const [fromYear, fromMonth] = from.split("-").map(Number);
  const end = to ? to.split("-").map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];
  const months = (end[0] - fromYear) * 12 + (end[1] - fromMonth) + 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(countText(lang, years, "yr", "yrs"));
  if (rest) parts.push(countText(lang, rest, "mo", "mos"));
  return parts.join(" ");
}

// "Mar 2024 – Present · 1 yr 10 mos"; null = "Present" (still working there)
function period(item: Experience, lang: Lang) {
  return `${monthLabel(item.from)} – ${item.to ? monthLabel(item.to) : translate(lang, "Present")} · ${duration(lang, item.from, item.to)}`;
}

// "editing" is the position in the modal: "new" for the add form, or the one being changed
export function ExperienceSection({ items, isMe }: { items: Experience[]; isMe: boolean }) {
  const t = useT();
  const lang = useLang();
  const [editing, setEditing] = useState<Experience | "new" | null>(null);
  if (!isMe && !items.length) return null;

  return (
    <Card id="experience" className="scroll-mt-20 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <CardTitle>{t("Experience")}</CardTitle>
        {isMe && (
          <Button variant="ghost" size="icon" aria-label="Add experience" onClick={() => setEditing("new")}>
            <PlusIcon className="size-6" />
          </Button>
        )}
      </div>

      {!items.length && <p className="mt-2 text-muted-foreground">Add your first position with the + button.</p>}

      <ul className="mt-2 divide-y">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 py-3">
            <OrgLogo name={item.company} />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold">{item.title}</h3>
              <p>{item.company}</p>
              <p className="text-muted-foreground">{period(item, lang)}</p>
              {item.description && <p className="mt-2 whitespace-pre-line">{item.description}</p>}
            </div>
            {isMe && (
              <div className="flex shrink-0 items-start">
                <Button variant="ghost" size="icon" aria-label={`Edit ${item.title}`} onClick={() => setEditing(item)}>
                  <PencilIcon className="size-5" />
                </Button>
                <DeleteButton label={`Delete ${item.title}`} action={deleteExperience.bind(null, item.id)} />
              </div>
            )}
          </li>
        ))}
      </ul>

      {editing && <ExperienceModal item={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}

function ExperienceModal({ item, onClose }: { item: Experience | null; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await saveExperience(item?.id ?? null, prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const errors = state?.errors ?? {};
  const value = (name: keyof Experience) => state?.values?.[name] ?? String(item?.[name] ?? "");

  return (
    <Modal title={item ? "Edit experience" : "Add experience"} onClose={onClose}>
      <form action={formAction} className="space-y-4">
        <Field label="Title*" error={errors.title}>
          <Input name="title" defaultValue={value("title")} placeholder="Frontend developer" required aria-invalid={Boolean(errors.title)} />
        </Field>
        <Field label="Company*" error={errors.company}>
          <Input name="company" defaultValue={value("company")} required aria-invalid={Boolean(errors.company)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date*" error={errors.from}>
            <Input name="from" type="month" defaultValue={value("from")} required aria-invalid={Boolean(errors.from)} />
          </Field>
          <Field label="End date (empty = Present)" error={errors.to}>
            <Input name="to" type="month" defaultValue={value("to")} aria-invalid={Boolean(errors.to)} />
          </Field>
        </div>
        <Field label="Description" error={errors.description}>
          <Textarea name="description" defaultValue={value("description")} rows={4} />
        </Field>

        {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}

        <div className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </Modal>
  );
}
