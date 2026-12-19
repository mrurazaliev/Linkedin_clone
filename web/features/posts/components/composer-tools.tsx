"use client";

import { useState } from "react";
import { useT } from "@/shared/lib/i18n-client";
import { readFile } from "@/shared/lib/image";
import { Button } from "@/shared/ui/button";
import { DialogClose, DialogTitle } from "@/shared/ui/dialog";
import { Field, Input, Textarea } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { CalendarIcon, CloseIcon, DocumentIcon, JobsIcon, PencilIcon, PollIcon } from "@/shared/ui/icons";

// What a tool gives back to the post window: its kind and its fields, with the names the API reads
// (eventTitle, jobTitle, pollOption1, documentUrl, ...). The window sends them as hidden inputs
export type Extra = { kind: "event" | "job" | "poll" | "document"; fields: Record<string, string> };

type StepProps = { initial: Extra | null; onDone: (extra: Extra) => void; onBack: () => void };


// the top and bottom of every tool screen: title and ×, then the fields, then Back and Done
function Screen({ title, onBack, done, children }: { title: string; onBack: () => void; done: { disabled: boolean; onClick: () => void }; children: React.ReactNode }) {
  const t = useT();
  return (
    <>
      <div className="flex shrink-0 items-center justify-between border-b px-6 py-4">
        <DialogTitle className="text-xl font-semibold">{t(title)}</DialogTitle>
        <DialogClose aria-label="Close" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
          <CloseIcon className="size-6" />
        </DialogClose>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">{children}</div>
      <div className="flex shrink-0 justify-end gap-2 border-t px-6 py-3">
        <Button variant="outline" size="md" onClick={onBack}>{t("Back")}</Button>
        <Button size="md" disabled={done.disabled} onClick={done.onClick}>{t("Done")}</Button>
      </div>
    </>
  );
}

// "Create an event": name, date and time, place (or Online)
export function EventStep({ initial, onDone, onBack }: StepProps) {
  const t = useT();
  const start = initial?.kind === "event" ? initial.fields : {};
  const [title, setTitle] = useState(start.eventTitle ?? "");
  // datetime-local is the reader's own time; the API gets it as an ISO time, so every time zone sees the same moment
  const [when, setWhen] = useState(start.eventStartsAt ? toLocalInput(start.eventStartsAt) : "");
  const [online, setOnline] = useState(start.eventPlace === "Online");
  const [place, setPlace] = useState(start.eventPlace && start.eventPlace !== "Online" ? start.eventPlace : "");
  const ready = title.trim() && when && (online || place.trim());

  return (
    <Screen title="Create an event" onBack={onBack} done={{
      disabled: !ready,
      onClick: () => onDone({ kind: "event", fields: { eventTitle: title.trim(), eventStartsAt: new Date(when).toISOString(), eventPlace: online ? "Online" : place.trim() } }),
    }}>
      <Field label={t("Event name*")}><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} autoFocus /></Field>
      <Field label={t("Date and time*")}><Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
      <label className="flex items-center gap-2"><input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} className="size-4" /> {t("Online event")}</label>
      {!online && <Field label={t("Address or venue*")}><Input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={120} /></Field>}
    </Screen>
  );
}

// "2026-12-28T13:00:00.000Z" → "2026-12-28T18:00" in the browser's time zone, for the datetime-local box
function toLocalInput(iso: string) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// "Share that you're hiring": the job goes to the Jobs page too, and the post links to it
export function JobStep({ initial, onDone, onBack }: StepProps) {
  const t = useT();
  const start = initial?.kind === "job" ? initial.fields : {};
  const [job, setJob] = useState({
    jobTitle: start.jobTitle ?? "", jobCompany: start.jobCompany ?? "", jobLocation: start.jobLocation ?? "",
    jobType: start.jobType ?? "office", jobEmployment: start.jobEmployment ?? "full-time", jobLevel: start.jobLevel ?? "entry",
    jobDescription: start.jobDescription ?? "",
  });
  const set = (name: keyof typeof job) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setJob({ ...job, [name]: e.target.value });
  // the same for the three lists (a Select gives the value itself, not an event)
  const pick = (name: keyof typeof job) => (value: string) => setJob({ ...job, [name]: value });
  const ready = job.jobTitle.trim() && job.jobCompany.trim() && job.jobLocation.trim();

  return (
    <Screen title="Share that you're hiring" onBack={onBack} done={{ disabled: !ready, onClick: () => onDone({ kind: "job", fields: job }) }}>
      <Field label={t("Job title*")}><Input value={job.jobTitle} onChange={set("jobTitle")} autoFocus /></Field>
      <Field label={t("Company*")}><Input value={job.jobCompany} onChange={set("jobCompany")} /></Field>
      <Field label={t("Location*")}><Input value={job.jobLocation} onChange={set("jobLocation")} placeholder="Dushanbe" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={t("Workplace type")}>
          <Select value={job.jobType} onValueChange={pick("jobType")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
            <SelectItem value="office">{t("On-site")}</SelectItem><SelectItem value="hybrid">{t("Hybrid")}</SelectItem><SelectItem value="remote">{t("Remote")}</SelectItem>
          </SelectContent>
          </Select>
        </Field>
        <Field label={t("Job type")}>
          <Select value={job.jobEmployment} onValueChange={pick("jobEmployment")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
            <SelectItem value="full-time">{t("Full-time")}</SelectItem><SelectItem value="part-time">{t("Part-time")}</SelectItem>
            <SelectItem value="contract">{t("Contract")}</SelectItem><SelectItem value="internship">{t("Internship")}</SelectItem>
          </SelectContent>
          </Select>
        </Field>
        <Field label={t("Experience level")}>
          <Select value={job.jobLevel} onValueChange={pick("jobLevel")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
            <SelectItem value="internship">{t("Internship")}</SelectItem><SelectItem value="entry">{t("Entry level")}</SelectItem>
            <SelectItem value="associate">{t("Associate")}</SelectItem><SelectItem value="mid-senior">{t("Mid-Senior level")}</SelectItem>
          </SelectContent>
          </Select>
        </Field>
      </div>
      <Field label={t("About the job")}><Textarea value={job.jobDescription} onChange={set("jobDescription")} maxLength={2000} /></Field>
    </Screen>
  );
}

// "Create a poll": a question, 2 to 4 answers, and how long it runs
export function PollStep({ initial, onDone, onBack }: StepProps) {
  const t = useT();
  const start = initial?.kind === "poll" ? initial.fields : {};
  const [question, setQuestion] = useState(start.pollQuestion ?? "");
  // the answers typed before (when ✎ opens the poll again), or two empty boxes
  const saved = [start.pollOption1, start.pollOption2, start.pollOption3, start.pollOption4].filter((option) => option) as string[];
  const [options, setOptions] = useState<string[]>(saved.length >= 2 ? saved : ["", ""]);
  const [days, setDays] = useState(start.pollDays ?? "7");
  const filled = options.filter((option) => option.trim());
  const ready = question.trim() && filled.length >= 2;

  function done() {
    const fields: Record<string, string> = { pollQuestion: question.trim(), pollDays: days };
    filled.forEach((option, i) => { fields[`pollOption${i + 1}`] = option.trim(); });
    onDone({ kind: "poll", fields });
  }

  return (
    <Screen title="Create a poll" onBack={onBack} done={{ disabled: !ready, onClick: done }}>
      <Field label={t("Your question*")}>
        <Textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={140} placeholder={t("E.g., How do you commute to work?")} autoFocus />
      </Field>
      {options.map((option, i) => (
        <Field key={i} label={`${t("Option")} ${i + 1}${i < 2 ? "*" : ""}`}>
          <div className="flex gap-2">
            <Input value={option} maxLength={30} placeholder={i === 0 ? t("E.g., Public transport") : ""}
              onChange={(e) => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))} />
            {i >= 2 && (
              <button type="button" aria-label={t("Remove")} onClick={() => setOptions(options.filter((_, j) => j !== i))}
                className="rounded-full p-2 text-muted-foreground hover:bg-black/8"><CloseIcon className="size-5" /></button>
            )}
          </div>
        </Field>
      ))}
      {options.length < 4 && (
        <Button variant="outline" size="sm" onClick={() => setOptions([...options, ""])}>+ {t("Add option")}</Button>
      )}
      <Field label={t("Poll duration")}>
        <Select value={days} onValueChange={setDays}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
          <SelectItem value="1">{t("1 day")}</SelectItem><SelectItem value="3">{t("3 days")}</SelectItem>
          <SelectItem value="7">{t("1 week")}</SelectItem><SelectItem value="14">{t("2 weeks")}</SelectItem>
        </SelectContent>
          </Select>
      </Field>
    </Screen>
  );
}

// "Add a document": a PDF from the computer and the title people see
export function DocumentStep({ initial, onDone, onBack }: StepProps) {
  const t = useT();
  const start = initial?.kind === "document" ? initial.fields : {};
  const [url, setUrl] = useState(start.documentUrl ?? "");
  const [name, setName] = useState(start.documentName ?? "");
  const [error, setError] = useState("");

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError(t("Choose a PDF file"));
      return;
    }
    try {
      setUrl(await readFile(file));
      setName(file.name);
      setError("");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Couldn't read this file");
    }
  }

  return (
    <Screen title="Share a document" onBack={onBack} done={{ disabled: !url || !name.trim(), onClick: () => onDone({ kind: "document", fields: { documentUrl: url, documentName: name.trim() } }) }}>
      {url ? (
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <DocumentIcon className="size-10 shrink-0 text-danger" />
          <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
          <button type="button" aria-label={t("Remove")} onClick={() => setUrl("")} className="rounded-full p-2 text-muted-foreground hover:bg-black/8"><CloseIcon className="size-5" /></button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center hover:bg-black/[0.03]">
          <DocumentIcon className="size-10 text-muted-foreground" />
          <span className="font-semibold text-primary">{t("Choose file")}</span>
          <span className="text-xs text-muted-foreground">{t("PDF, up to 2 MB")}</span>
          <input type="file" accept="application/pdf" onChange={pick} className="sr-only" />
        </label>
      )}
      {error && <p className="text-sm font-semibold text-danger" role="alert">{error}</p>}
      {url && <Field label={t("Document title*")}><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} /></Field>}
    </Screen>
  );
}

// the chosen tool as a small card in the post window, with ✎ to change it and × to take it away
export function ExtraPreview({ extra, onEdit, onRemove }: { extra: Extra; onEdit: () => void; onRemove: () => void }) {
  const t = useT();
  const f = extra.fields;
  const icons = { event: CalendarIcon, job: JobsIcon, poll: PollIcon, document: DocumentIcon };
  const Icon = icons[extra.kind];
  const lines = {
    event: [f.eventTitle, `${new Date(f.eventStartsAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · ${f.eventPlace}`],
    job: [f.jobTitle, `${f.jobCompany} · ${f.jobLocation}`],
    poll: [f.pollQuestion, [f.pollOption1, f.pollOption2, f.pollOption3, f.pollOption4].filter(Boolean).join(" · ")],
    document: [f.documentName, "PDF"],
  }[extra.kind];

  return (
    <div className="mb-3 flex items-center gap-3 rounded-lg border p-3">
      <Icon className="size-8 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{lines[0]}</span>
        <span className="block truncate text-sm text-muted-foreground">{lines[1]}</span>
      </span>
      <button type="button" onClick={onEdit} aria-label={t("Edit")} className="rounded-full p-2 text-muted-foreground hover:bg-black/8"><PencilIcon className="size-5" /></button>
      <button type="button" onClick={onRemove} aria-label={t("Remove")} className="rounded-full p-2 text-muted-foreground hover:bg-black/8"><CloseIcon className="size-5" /></button>
    </div>
  );
}
