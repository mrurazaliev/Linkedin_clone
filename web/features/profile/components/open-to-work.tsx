"use client";

import { startTransition, useActionState, useState } from "react";
import type { FormState, JobPreferences } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Modal } from "@/shared/ui/modal";
import { PencilIcon } from "@/shared/ui/icons";
import { useT } from "@/shared/lib/i18n-client";
import { JobPreferencesFields, saveJobPreferences } from "@/features/onboarding";

// "Open to" on my own profile: the same questions as the onboarding's second step, in a window
export function OpenToButton({ openTo }: { openTo: JobPreferences }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>{t("Open to")}</Button>
      {open && <OpenToModal openTo={openTo} onClose={() => setOpen(false)} />}
    </>
  );
}

function OpenToModal({ openTo, onClose }: { openTo: JobPreferences; onClose: () => void }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await saveJobPreferences(prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const looking = openTo.titles.length > 0 || openTo.locations.length > 0;

  return (
    <Modal title={t("Open to work")} onClose={onClose}>
      <form action={formAction} className="space-y-5">
        <p className="text-muted-foreground">{t("Choose up to 5 job titles and locations. We’ll show them on your profile as Open to work.")}</p>
        <JobPreferencesFields initial={openTo} />
        {state?.message && <p className="text-sm font-semibold text-danger" role="alert">{t(state.message)}</p>}
        <div className="flex items-center justify-end gap-2 border-t pt-4">
          {/* "Turn off" saves empty lists: an empty form, sent the same way as the real one */}
          {looking && (
            <Button type="button" variant="ghost" onClick={() => startTransition(() => formAction(new FormData()))} disabled={pending}>{t("Turn off")}</Button>
          )}
          <Button type="submit" disabled={pending}>{pending ? t("Saving…") : t("Save")}</Button>
        </div>
      </form>
    </Modal>
  );
}

// the card under the intro, for everyone who opens the profile: "Open to work · Frontend developer roles · Dushanbe · Remote".
// On my own profile the pencil opens the same window
export function OpenToWorkCard({ openTo, isMe }: { openTo: JobPreferences; isMe: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  if (!openTo.titles.length && !openTo.locations.length) return null;
  const places = [...openTo.locations, ...(openTo.remote ? [t("Remote")] : [])];

  return (
    <div className="relative mt-4 max-w-[420px] rounded-lg bg-[#e7f3ec] p-3 pr-10">
      <p className="font-semibold">{t("Open to work")}</p>
      {openTo.titles.length > 0 && <p>{openTo.titles.join(", ")}</p>}
      {places.length > 0 && <p className="text-muted-foreground">{places.join(" · ")}</p>}
      {isMe && (
        <button type="button" onClick={() => setOpen(true)} aria-label={t("Edit")} className="absolute top-2 right-2 rounded-full p-1.5 text-muted-foreground hover:bg-black/8">
          <PencilIcon className="size-5" />
        </button>
      )}
      {open && <OpenToModal openTo={openTo} onClose={() => setOpen(false)} />}
    </div>
  );
}
