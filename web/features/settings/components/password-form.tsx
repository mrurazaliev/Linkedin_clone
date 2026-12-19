"use client";

import { useActionState } from "react";
import { useT } from "@/shared/lib/i18n-client";
import { Button } from "@/shared/ui/button";
import { PasswordInput } from "@/shared/ui/password-input";
import { Field } from "@/shared/ui/input";
import { changePassword } from "../actions";

// current password + new one; a green line when it worked
export function PasswordForm() {
  const t = useT();
  const [state, formAction, pending] = useActionState(changePassword, null);
  const errors = state?.errors ?? {};
  const done = state?.message === "Password changed";

  return (
    // key: an empty form again after a change
    <form action={formAction} key={done ? "done" : "form"} className="max-w-md space-y-3">
      <Field label={t("Current password")} error={errors.currentPassword}>
        <PasswordInput name="currentPassword" autoComplete="current-password" required aria-invalid={Boolean(errors.currentPassword)} />
      </Field>
      <Field label={t("New password")} error={errors.newPassword}>
        <PasswordInput name="newPassword" autoComplete="new-password" minLength={6} required aria-invalid={Boolean(errors.newPassword)} />
      </Field>
      {done && <p className="font-semibold text-success" role="status">{t("Password changed")}</p>}
      <Button type="submit" disabled={pending}>{pending ? "…" : t("Save password")}</Button>
    </form>
  );
}
