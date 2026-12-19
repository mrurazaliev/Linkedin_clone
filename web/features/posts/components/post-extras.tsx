"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { Poll, PostExtras as Extras } from "@/shared/api/types";
import { useT } from "@/shared/lib/i18n-client";
import { dataUrlSize, openDataUrl } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { CalendarIcon, CheckIcon, DocumentIcon } from "@/shared/ui/icons";
import { votePoll } from "../actions";

const WORKPLACE: Record<string, string> = { office: "On-site", hybrid: "Hybrid", remote: "Remote" };

type Props = { postId: number; extras: Extras; readOnly?: boolean };

// The event, job, poll or document under a post's text (a post has at most one).
// readOnly: inside a repost's small card, which is itself a link, so no buttons or links here
export function PostExtras({ postId, extras, readOnly = false }: Props) {
  const t = useT();
  const { event, job, poll, document } = extras;

  if (event) {
    const date = new Date(event.startsAt);
    return (
      <div className="mx-4 my-2 flex gap-3 rounded-lg border p-3">
        {/* the date as a little calendar page, like LinkedIn's event card */}
        <div className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-md border">
          <span className="w-full bg-danger py-0.5 text-center text-xs font-semibold text-white uppercase" suppressHydrationWarning>
            {date.toLocaleString("en-GB", { month: "short" })}
          </span>
          <span className="py-1 text-xl font-semibold" suppressHydrationWarning>{date.getDate()}</span>
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-xs font-semibold text-muted-foreground"><CalendarIcon className="size-4" /> {t("Event")}</p>
          <p className="text-base font-semibold">{event.title}</p>
          <p className="text-sm text-muted-foreground" suppressHydrationWarning>
            {date.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </p>
          <p className="text-sm text-muted-foreground">{event.place}</p>
        </div>
      </div>
    );
  }

  if (job) {
    const body = (
      <>
        <span className="flex size-12 shrink-0 items-center justify-center rounded bg-primary/10 text-lg font-semibold text-primary">
          {job.company.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-muted-foreground">{t("Hiring")}</span>
          <span className="block truncate text-base font-semibold">{job.title}</span>
          <span className="block truncate text-sm text-muted-foreground">{job.company} · {job.location} ({t(WORKPLACE[job.type] ?? job.type)})</span>
        </span>
      </>
    );
    if (readOnly) return <div className="mx-4 my-2 flex items-center gap-3 rounded-lg border p-3">{body}</div>;
    return (
      <Link href={`/jobs/${job.id}`} className="mx-4 my-2 flex items-center gap-3 rounded-lg border p-3 hover:bg-black/[0.03]">
        {body}
        <span className="shrink-0 rounded-full border border-primary px-4 py-1 font-semibold text-primary">{t("View job")}</span>
      </Link>
    );
  }

  if (poll) return <PollBox postId={postId} poll={poll} readOnly={readOnly} />;

  if (document) {
    return (
      <div className="mx-4 my-2 flex items-center gap-3 rounded-lg border p-3">
        <DocumentIcon className="size-10 shrink-0 text-danger" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{document.name}</span>
          <span className="block text-xs text-muted-foreground">PDF · {dataUrlSize(document.url)}</span>
        </span>
        {!readOnly && (
          <>
            <Button variant="outline" size="sm" onClick={() => openDataUrl(document.url)}>{t("Open")}</Button>
            <a href={document.url} download={document.name} className="font-semibold text-primary hover:underline">{t("Download")}</a>
          </>
        )}
      </div>
    );
  }

  return null;
}

// "1d left" / "3h left" / "Poll ended"
function timeLeft(endsAt: string, ended: boolean) {
  if (ended) return "Poll ended";
  const hours = Math.max(1, Math.round((new Date(endsAt).getTime() - Date.now()) / 3_600_000));
  return hours >= 24 ? `${Math.round(hours / 24)}d left` : `${hours}h left`;
}

// LinkedIn's poll: the question, an outlined button per answer; after my vote, bars with percents.
// Clicking another answer moves my vote
function PollBox({ postId, poll: initial, readOnly }: { postId: number; poll: Poll; readOnly: boolean }) {
  const t = useT();
  const [poll, setPoll] = useState(initial);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const showResults = poll.myVote !== null || poll.ended;

  function vote(optionId: number) {
    startTransition(async () => {
      const result = await votePoll(postId, optionId);
      if (result.poll) setPoll(result.poll);
      else setError(result.error ?? "Couldn't vote");
    });
  }

  return (
    <div className="mx-4 my-2 rounded-lg border p-4">
      <p className="text-base font-semibold">{poll.question}</p>
      <p className="mb-3 text-xs text-muted-foreground">{t("You can see how people vote.")}</p>
      <ul className="space-y-2">
        {poll.options.map((option) => {
          const percent = poll.totalVotes ? Math.round((option.votes / poll.totalVotes) * 100) : 0;
          const mine = poll.myVote === option.id;
          return (
            <li key={option.id}>
              {showResults ? (
                <button type="button" disabled={readOnly || poll.ended || pending} onClick={() => vote(option.id)}
                  className="relative flex w-full items-center overflow-hidden rounded-md px-3 py-1.5 text-left disabled:cursor-default">
                  <span className={cn("absolute inset-y-0 left-0 rounded-md", mine ? "bg-success/30" : "bg-black/10")} style={{ width: `${percent}%` }} />
                  <span className="relative flex flex-1 items-center gap-1 font-semibold">
                    {option.text} {mine && <CheckIcon className="size-4 text-success" />}
                  </span>
                  <span className="relative font-semibold">{percent}%</span>
                </button>
              ) : (
                <button type="button" disabled={readOnly || pending} onClick={() => vote(option.id)}
                  className="w-full rounded-full border border-primary py-1.5 font-semibold text-primary hover:bg-primary/10 hover:ring-1 hover:ring-primary">
                  {option.text}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {error && <p className="mt-2 text-sm font-semibold text-danger" role="alert">{error}</p>}
      <p className="mt-3 text-xs text-muted-foreground" suppressHydrationWarning>
        {poll.totalVotes} {t(poll.totalVotes === 1 ? "vote" : "votes")} · {t(timeLeft(poll.endsAt, poll.ended))}
      </p>
    </div>
  );
}
