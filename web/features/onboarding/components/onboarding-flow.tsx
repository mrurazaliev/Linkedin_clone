"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Field, Input } from "@/shared/ui/input";
import { Combobox } from "@/shared/ui/combobox";
import { Switch } from "@/shared/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { ChevronLeftIcon } from "@/shared/ui/icons";
import { cn } from "@/shared/lib/utils";
import { useT } from "@/shared/lib/i18n-client";
import { saveJobPreferences, saveRecentRole } from "../actions";
import { FIELDS_OF_STUDY, JOB_TITLES, SCHOOLS } from "../suggestions";
import { JobPreferencesFields } from "./job-preferences-fields";

// LinkedIn's first-time setup after "Agree & Join", in two steps with a progress bar on top:
// 1. your most recent job (or school, with "I'm a student"), 2. the jobs you'd like (titles, cities, remote).
export function OnboardingFlow({ firstName }: { firstName: string }) {
  const t = useT();
  const [step, setStep] = useState<1 | 2>(1);
  // step 1 is saved once; coming back with the arrow and pressing Continue again doesn't add it twice
  const [roleSaved, setRoleSaved] = useState(false);

  return (
    <div>
      {/* progress: half after step 1, full on step 2 */}
      <div className="mb-6 h-1 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step}>
        <div className={cn("h-full rounded-full bg-primary transition-[width] duration-300", step === 1 ? "w-1/2" : "w-full")} />
      </div>

      {step === 2 && (
        <button type="button" onClick={() => setStep(1)} aria-label={t("Back")} className="-ml-2 mb-2 rounded-full p-2 text-muted-foreground hover:bg-black/5">
          <ChevronLeftIcon className="size-5" />
        </button>
      )}

      {/* both steps stay on the page (one hidden), so going back and forth keeps what was typed */}
      <div hidden={step !== 1}>
        <RoleStep firstName={firstName} saved={roleSaved} onDone={() => { setRoleSaved(true); setStep(2); }} />
      </div>
      <div hidden={step !== 2}>
        <PreferencesStep />
      </div>
    </div>
  );
}

// ---------- step 1 ----------

function RoleStep({ firstName, saved, onDone }: { firstName: string; saved: boolean; onDone: () => void }) {
  const t = useT();
  const [student, setStudent] = useState(false);
  const year = new Date().getFullYear();
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    if (saved) {
      onDone();
      return null;
    }
    const result = await saveRecentRole(prev, formData);
    if (!result) onDone();
    return result;
  }, null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <h1 className="text-2xl font-semibold">{student ? t("Where do you study?") : t("What’s your most recent job title?")}</h1>
        <p className="mt-1 text-muted-foreground">
          {t("Hi")} {firstName}! {t("Your profile helps you discover new people and opportunities. You can change it later.")}
        </p>
      </div>

      {/* "I'm a student": a switch, like LinkedIn's */}
      <div className="flex items-center justify-between gap-3 rounded-lg border border-black/10 bg-muted/60 px-4 py-3">
        <label htmlFor="onboarding-student" className="cursor-pointer font-semibold">{t("I’m a student")}</label>
        <Switch id="onboarding-student" name="student" checked={student} onCheckedChange={setStudent} />
      </div>

      {student ? (
        <>
          <Field label={t("School or college/university*")} error={errors.school}>
            <SuggestInput key="school" name="school" items={SCHOOLS} defaultValue={values.school} placeholder={t("Ex: Tajik National University")} invalid={Boolean(errors.school)} />
          </Field>
          <Field label={t("Field of study*")} error={errors.field}>
            <SuggestInput key="field" name="field" items={FIELDS_OF_STUDY} defaultValue={values.field} placeholder={t("Ex: Computer Science")} invalid={Boolean(errors.field)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("Start year*")} error={errors.from}>
              <YearSelect name="from" from={year - 10} to={year} value={values.from ?? String(year - 1)} />
            </Field>
            <Field label={t("End year (or expected)*")} error={errors.to}>
              <YearSelect name="to" from={year - 10} to={year + 7} value={values.to ?? String(year + 3)} />
            </Field>
          </div>
        </>
      ) : (
        <>
          <Field label={t("Most recent job title*")} error={errors.title}>
            <SuggestInput key="title" name="title" items={JOB_TITLES} defaultValue={values.title} placeholder={t("Ex: Frontend developer")} invalid={Boolean(errors.title)} />
          </Field>
          <Field label={t("Most recent company*")} error={errors.company}>
            <Input name="company" defaultValue={values.company} autoComplete="organization" placeholder={t("Ex: Somon Digital")} aria-invalid={Boolean(errors.company)} />
          </Field>
        </>
      )}

      {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{t(state.message)}</p>}
      <Button type="submit" size="md" className="w-full" disabled={pending}>{pending ? t("Saving…") : t("Continue")}</Button>
    </form>
  );
}

// a year from a list (shadcn Select); it sends its value with the form under `name`
function YearSelect({ name, from, to, value }: { name: string; from: number; to: number; value: string }) {
  const years = [];
  for (let y = to; y >= from; y--) years.push(String(y));
  return (
    <Select name={name} defaultValue={value}>
      <SelectTrigger><SelectValue /></SelectTrigger>
      <SelectContent>
        {years.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

// a text box with suggestions (school, field, job title); keeps its own text and sends it under `name`
function SuggestInput({ name, items, defaultValue, placeholder, invalid }: { name: string; items: string[]; defaultValue?: string; placeholder?: string; invalid: boolean }) {
  const [value, setValue] = useState(defaultValue ?? "");
  return <Combobox name={name} value={value} onValueChange={setValue} items={items} placeholder={placeholder} aria-invalid={invalid} />;
}

// ---------- step 2 ----------

function PreferencesStep() {
  const t = useT();
  const router = useRouter();
  const [chosen, setChosen] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await saveJobPreferences(prev, formData);
    if (!result) router.push("/feed");
    return result;
  }, null);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <h1 className="text-2xl font-semibold">{t("What kind of jobs are you interested in?")}</h1>
        <p className="mt-1 text-muted-foreground">{t("Choose up to 5 job titles and locations. We’ll show them on your profile as Open to work.")}</p>
      </div>
      <JobPreferencesFields onChange={setChosen} />
      {state?.message && <p className="text-sm font-semibold text-danger" role="alert">{t(state.message)}</p>}
      <div className="space-y-2">
        <Button type="submit" size="md" className="w-full" disabled={pending || !chosen}>{pending ? t("Saving…") : t("Continue")}</Button>
        <Link href="/feed" className="block rounded-full py-2 text-center font-semibold text-muted-foreground hover:bg-black/5">{t("Skip")}</Link>
      </div>
    </form>
  );
}
