"use client";

import { useActionState, useState } from "react";
import type { FormState, Profile } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { PencilIcon } from "@/shared/ui/icons";
import { Field, Input, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { PictureInput } from "@/shared/ui/picture-input";
import { updateProfile } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// the pencil on my own top card; opens the form with name, headline, location, about and the two pictures (picked on the computer)
export function EditProfileButton({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Edit profile" onClick={() => setOpen(true)}>
        <PencilIcon className="size-6" />
      </Button>
      {open && <EditProfileModal profile={profile} onClose={() => setOpen(false)} />}
    </>
  );
}

function EditProfileModal({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const t = useT();
  // the action answers null when the API saved it: then the modal can close
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await updateProfile(prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const errors = state?.errors ?? {};
  // after an error show what was typed, otherwise what is saved now
  const value = (name: keyof Profile) => state?.values?.[name] ?? String(profile[name] ?? "");

  return (
    <Modal title={t("Edit intro")} onClose={onClose}>
      <form action={formAction} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name*" error={errors.firstName}>
            <Input name="firstName" defaultValue={value("firstName")} required aria-invalid={Boolean(errors.firstName)} />
          </Field>
          <Field label="Last name*" error={errors.lastName}>
            <Input name="lastName" defaultValue={value("lastName")} required aria-invalid={Boolean(errors.lastName)} />
          </Field>
        </div>
        <Field label="Headline*" error={errors.headline}>
          <Input name="headline" defaultValue={value("headline")} required aria-invalid={Boolean(errors.headline)} />
        </Field>
        <Field label="Location" error={errors.location}>
          <Input name="location" defaultValue={value("location")} placeholder="Dushanbe, Tajikistan" />
        </Field>
        <Field label={t("About")} error={errors.about}>
          <Textarea name="about" defaultValue={value("about")} rows={5} />
        </Field>
        <Field label="Profile photo" error={errors.avatarUrl}>
          <PictureInput name="avatarUrl" defaultValue={value("avatarUrl")} shape="round" maxSide={400} />
        </Field>
        <Field label="Cover picture" error={errors.coverUrl}>
          <PictureInput name="coverUrl" defaultValue={value("coverUrl")} shape="wide" maxSide={1600} />
        </Field>

        {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}

        <div className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </Modal>
  );
}
