"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { CheckIcon } from "@/shared/ui/icons";
import { Field, Input, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { applyToJob } from "../actions";
import { useT } from "@/shared/lib/i18n-client";

// "Apply" opens the form; once applied (now or before) it is a disabled "Applied" with a check icon for good
export function ApplyButton({ jobId, jobTitle, applied }: { jobId: number; jobTitle: string; applied: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);

  if (applied) {
    return <Button size="md" variant="outline" disabled>{t("Applied")} <CheckIcon className="size-4" /></Button>;
  }
  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>{t("Apply")}</Button>
      {open && <ApplyModal jobId={jobId} jobTitle={jobTitle} onClose={() => setOpen(false)} />}
    </>
  );
}

function ApplyModal({ jobId, jobTitle, onClose }: { jobId: number; jobTitle: string; onClose: () => void }) {
  // null from the action = saved: close; the page comes back with applied = true
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await applyToJob(jobId, prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};

  return (
    <Modal title={`Apply: ${jobTitle}`} onClose={onClose}>
      <form action={formAction} className="space-y-4">
        <Field label="Cover letter*" error={errors.coverLetter}>
          <Textarea
            name="coverLetter"
            rows={6}
            required
            defaultValue={values.coverLetter}
            placeholder="Why are you a good fit for this job?"
            aria-invalid={Boolean(errors.coverLetter)}
          />
        </Field>
        <Field label="Link to your CV*" error={errors.cvUrl}>
          <Input name="cvUrl" type="url" required defaultValue={values.cvUrl} placeholder="https://drive.google.com/…" aria-invalid={Boolean(errors.cvUrl)} />
        </Field>

        {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}

        <div className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Submit application"}</Button>
        </div>
      </form>
    </Modal>
  );
}
