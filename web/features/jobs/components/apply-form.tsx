"use client";

import { useActionState, useRef, useState } from "react";
import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { CloseIcon, DocumentIcon, UploadIcon } from "@/shared/ui/icons";
import { Input, Textarea } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import { dataUrlSize, readFile } from "@/shared/lib/image";
import { useT } from "@/shared/lib/i18n-client";
import { applyToJob } from "../actions";

type Resume = { url: string; name: string };
const RESUME_TYPES = /\.(pdf|docx?)$/i; // the same rule as the API

// the job page's apply form: name and e-mail filled from my profile, phone, a cover letter and the resume file
// (drag it onto the box or click it). The file goes to the API as a data URL in a hidden field.
// After it is sent the page comes back with my application in place of the form
export function ApplyForm({ jobId, name, email }: { jobId: number; name: string; email: string }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(applyToJob.bind(null, jobId), null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};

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
    <form action={formAction} className="mt-6 space-y-5" noValidate>
      <Labeled label={t("Full name")} error={errors.fullName}>
        <Input name="fullName" autoComplete="name" defaultValue={values.fullName ?? name} placeholder={t("Enter your full name")}
          aria-invalid={Boolean(errors.fullName)} />
      </Labeled>
      <Labeled label={t("Phone")} error={errors.phone}>
        <Input name="phone" type="tel" autoComplete="tel" defaultValue={values.phone} placeholder="+992 93 123 45 67"
          aria-invalid={Boolean(errors.phone)} />
      </Labeled>
      <Labeled label={t("Email")} error={errors.email}>
        <Input name="email" type="email" autoComplete="email" defaultValue={values.email ?? email} aria-invalid={Boolean(errors.email)} />
      </Labeled>
      <Labeled label={t("Cover letter")} error={errors.coverLetter}>
        <Textarea name="coverLetter" rows={5} defaultValue={values.coverLetter} placeholder={t("Tell us about yourself")}
          aria-invalid={Boolean(errors.coverLetter)} />
      </Labeled>

      <div>
        <p className="mb-1 text-sm font-semibold">{t("Resume")}</p>
        <input type="hidden" name="resumeUrl" value={resume?.url ?? ""} />
        <input type="hidden" name="resumeName" value={resume?.name ?? ""} />
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
          onChange={(event) => { pick(event.target.files?.[0]); event.target.value = ""; }} />
        {resume ? (
          <div className="flex items-center gap-3 rounded-md bg-card px-4 py-3 ring-1 ring-border">
            <DocumentIcon className="size-7 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{resume.name}</span>
              <span className="block text-sm text-muted-foreground">{dataUrlSize(resume.url)}</span>
            </span>
            <button type="button" onClick={() => setResume(null)} aria-label={t("Remove file")}
              className="rounded-full p-1.5 text-muted-foreground hover:bg-black/5">
              <CloseIcon className="size-5" />
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()}
            onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => { event.preventDefault(); setDragging(false); pick(event.dataTransfer.files[0]); }}
            className={cn("flex w-full flex-col items-center gap-1 rounded-md border border-dashed border-black/40 bg-card px-4 py-6 text-center hover:border-primary",
              dragging && "border-primary bg-primary-soft", (fileError || errors.resume) && "border-danger")}>
            <span className="flex items-center gap-2 font-semibold"><UploadIcon className="size-5" /> {t("Drag a file here or upload it")}</span>
            <span className="text-sm text-muted-foreground">{t("pdf, doc or docx, up to 2 MB")}</span>
          </button>
        )}
        {(fileError || (!resume && errors.resume)) && (
          <p className="mt-1 text-sm font-semibold text-danger">{fileError || errors.resume}</p>
        )}
      </div>

      {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}

      <Button type="submit" size="md" disabled={pending} className="w-full">{t(pending ? "Sending…" : "Send application")}</Button>
    </form>
  );
}

// label on top, the field, the error under it (like Field in shared/ui/input, with a darker label)
function Labeled({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="block text-sm font-semibold text-danger">{error}</span>}
    </label>
  );
}
