"use client";

import { useActionState, useRef, useState } from "react";
import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { CheckIcon, CloseIcon } from "@/shared/ui/icons";
import { Input, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { cn } from "@/shared/lib/utils";
import { readFile } from "@/shared/lib/image";
import { useT } from "@/shared/lib/i18n-client";
import { applyToJob } from "../actions";

type Props = { jobId: number; jobTitle: string; name: string; email: string; applied: boolean };

// "Apply for this job" on the job page opens the apply modal; once applied it is a disabled "Applied ✓"
export function ApplyButton({ jobId, jobTitle, name, email, applied }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);

  if (applied) {
    return <Button size="md" variant="outline" disabled>{t("Applied")} <CheckIcon className="size-4" /></Button>;
  }
  return (
    <>
      <Button size="md" onClick={() => setOpen(true)}>{t("Apply for this job")}</Button>
      {open && <ApplyModal jobId={jobId} jobTitle={jobTitle} name={name} email={email} onClose={() => setOpen(false)} />}
    </>
  );
}

type Resume = { url: string; name: string };
const RESUME_TYPES = /\.(pdf|docx?)$/i; // the same rule as the API

type ModalProps = Omit<Props, "applied"> & { onClose: () => void };

// the job's title on top with ×; name and phone, e-mail and the CV file side by side, "Why should we hire you?",
// then Send on the right. Name and e-mail come from my profile. The CV goes to the API as a data URL in a hidden field.
// When it is sent the modal closes and the page comes back with "Applied" and my application
function ApplyModal({ jobId, jobTitle, name, email, onClose }: ModalProps) {
  const t = useT();
  // null from the action = sent: close
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await applyToJob(jobId, prev, formData);
    if (!result) onClose();
    return result;
  }, null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [fileError, setFileError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};
  const resumeError = fileError || (!resume ? errors.resume : "");

  async function pick(file: File | undefined) {
    if (!file) return;
    setFileError("");
    if (!RESUME_TYPES.test(file.name)) {
      setFileError(t("Choose a pdf, doc or docx file"));
      return;
    }
    try {
      setResume({ url: await readFile(file), name: file.name });
    } catch (problem) {
      setFileError(problem instanceof Error ? problem.message : "Couldn't read this file");
    }
  }

  return (
    <Modal title={jobTitle} onClose={onClose} className="sm:max-w-3xl">
      <form action={formAction} noValidate>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Labeled label={t("First and last name")} error={errors.fullName}>
            <Input name="fullName" autoComplete="name" defaultValue={values.fullName ?? name} placeholder={t("First and last name")}
              aria-invalid={Boolean(errors.fullName)} className="h-12" />
          </Labeled>
          <Labeled label={t("Phone number")} error={errors.phone}>
            <Input name="phone" type="tel" autoComplete="tel" defaultValue={values.phone} placeholder="+992 000 00 00 00"
              aria-invalid={Boolean(errors.phone)} className="h-12" />
          </Labeled>
          <Labeled label={t("Email")} error={errors.email}>
            <Input name="email" type="email" autoComplete="email" defaultValue={values.email ?? email} placeholder="E-mail"
              aria-invalid={Boolean(errors.email)} className="h-12" />
          </Labeled>

          {/* "Upload | CV / Portfolio": one box, the left part picks the file, the right part shows its name */}
          <div className="space-y-1">
            <p className="text-sm font-semibold">{t("Upload your CV")}</p>
            <input type="hidden" name="resumeUrl" value={resume?.url ?? ""} />
            <input type="hidden" name="resumeName" value={resume?.name ?? ""} />
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" aria-label={t("Upload your CV")}
              onChange={(event) => { pick(event.target.files?.[0]); event.target.value = ""; }} />
            <div className={cn("flex h-12 items-stretch overflow-hidden rounded-md border border-black/60 bg-white", resumeError && "border-danger")}>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="shrink-0 border-r border-black/20 px-4 font-semibold text-primary hover:bg-primary-soft">
                {t("Upload")}
              </button>
              <span className={cn("flex min-w-0 flex-1 items-center px-3", !resume && "text-muted-foreground")}>
                <span className="truncate">{resume ? resume.name : t("CV / Portfolio")}</span>
              </span>
              {resume && (
                <button type="button" onClick={() => setResume(null)} aria-label={t("Remove file")}
                  className="px-3 text-muted-foreground hover:bg-black/5">
                  <CloseIcon className="size-5" />
                </button>
              )}
            </div>
            <span className={cn("block text-sm", resumeError ? "font-semibold text-danger" : "text-muted-foreground")}>
              {resumeError || t("pdf, doc or docx, up to 2 MB")}
            </span>
          </div>

          <div className="sm:col-span-2">
            <Labeled label={t("Why should we hire you?")} error={errors.coverLetter}>
              <Textarea name="coverLetter" rows={3} defaultValue={values.coverLetter} aria-invalid={Boolean(errors.coverLetter)} />
            </Labeled>
          </div>
        </div>

        {state?.message && !Object.keys(errors).length && <p className="mt-4 text-sm font-semibold text-danger" role="alert">{state.message}</p>}

        <div className="-mx-6 mt-6 flex justify-end border-t px-6 pt-4">
          <Button type="submit" size="md" disabled={pending} className="min-w-40">{t(pending ? "Sending…" : "Send")}</Button>
        </div>
      </form>
    </Modal>
  );
}

// label on top, the field, the error under it
function Labeled({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="block text-sm font-semibold text-danger">{error}</span>}
    </label>
  );
}
