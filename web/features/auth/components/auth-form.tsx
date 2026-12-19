"use client";

import { useActionState } from "react";
import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { PasswordInput } from "@/shared/ui/password-input";
import { Field, Input } from "@/shared/ui/input";
import { useT } from "@/shared/lib/i18n-client";

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  mode: "login" | "register";
};

// one form for both pages; register adds name and headline. Errors come back from the API per field
export function AuthForm({ action, mode }: Props) {
  const t = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};
  // the top message only when no field explains it already
  const topMessage = state?.message && !Object.keys(errors).length ? state.message : "";

  const input = (name: string, props: React.ComponentProps<"input"> = {}) => (
    <Input name={name} defaultValue={values[name]} aria-invalid={Boolean(errors[name])} key={`${name}-${values[name]}`} {...props} />
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {mode === "register" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("First name")} error={errors.firstName}>{input("firstName", { autoComplete: "given-name" })}</Field>
          <Field label={t("Last name")} error={errors.lastName}>{input("lastName", { autoComplete: "family-name" })}</Field>
        </div>
      )}
      <Field label={t("Email")} error={errors.email}>{input("email", { type: "email", autoComplete: "email" })}</Field>
      <Field label={mode === "register" ? t("Password (6+ characters)") : t("Password")} error={errors.password}>
        <PasswordInput name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={Boolean(errors.password)} />
      </Field>
      {mode === "register" && (
        <Field label={t("Headline")} error={errors.headline}>{input("headline", { placeholder: t("Frontend developer at …") })}</Field>
      )}

      {topMessage && <p className="text-sm font-semibold text-danger" role="alert">{topMessage}</p>}

      <Button type="submit" size="md" className="w-full" disabled={pending}>
        {pending ? t("Please wait…") : mode === "login" ? t("Sign in") : t("Agree & Join")}
      </Button>
    </form>
  );
}
