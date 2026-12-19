"use client";

import { useActionState, useState } from "react";
import type { FormState, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import {
  CalendarIcon, CaretDownIcon, CelebrateIcon, ClockIcon, CloseIcon, DocumentIcon,
  ImageIcon, JobsIcon, PencilIcon, PlusIcon, PollIcon,
} from "@/shared/ui/icons";
import { MediaEditor } from "./media-editor";
import { CommentsPicker, VisibilityPicker, type CommentsSetting, type Visibility } from "./audience-pickers";
import { OccasionPicker } from "./occasion-picker";
import { DocumentStep, EventStep, ExtraPreview, JobStep, PollStep, type Extra } from "./composer-tools";
import { useT } from "@/shared/lib/i18n-client";

type Step = "post" | "media" | "occasion" | Extra["kind"];

type Props = {
  me: UserCard;
  // createPost, or updatePost for one post: null = saved
  save: (prev: FormState, formData: FormData) => Promise<FormState>;
  onClose: () => void;
  // when editing: the post as it is now
  initial?: { text: string; imageUrl: string; visibility?: Visibility; commentsSetting?: CommentsSetting };
  startWith?: Step; // "Photo" on the Start a post card opens the media editor first
  submitLabel?: string;
};

// LinkedIn's post window: me on top, a big text box, the tools row, "Post" at the bottom right.
// It has three screens: the post itself, the media editor and "Choose an occasion"
export function Composer({ me, save, onClose, initial, startWith = "post", submitLabel = "Post" }: Props) {
  const t = useT();
  const [step, setStep] = useState<Step>(startWith);
  const [text, setText] = useState(initial?.text ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [moreTools, setMoreTools] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>(initial?.visibility ?? "anyone");
  const [commentsSetting, setCommentsSetting] = useState<CommentsSetting>(initial?.commentsSetting ?? "anyone");
  // an event, job, poll or document; a post has one of them or a picture, so choosing one removes the other
  const [extra, setExtra] = useState<Extra | null>(null);
  const editing = Boolean(initial);

  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await save(prev, formData);
    if (!result) onClose();
    return result;
  }, null);

  const empty = !text.trim() && !imageUrl && !extra;
  // the API names the field that is wrong; any of them is shown above the Post button
  const error = state?.errors ? Object.values(state.errors)[0] : state?.message;

  function chooseExtra(next: Extra) {
    setExtra(next);
    setImageUrl("");
    setStep("post");
  }

  return (
    // shadcn/ui Dialog: Esc, click outside, focus trap. Full screen on phones, 744 px wide from sm:
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex h-dvh max-w-none flex-col gap-0 overflow-hidden rounded-none border-none bg-card p-0 sm:h-auto sm:max-h-[88vh] sm:max-w-[744px] sm:rounded-lg"
      >
        {step === "media" && (
          <MediaEditor
            imageUrl={imageUrl}
            onBack={() => setStep("post")}
            onDone={(url) => { setImageUrl(url); setExtra(null); setStep("post"); }}
          />
        )}

        {step === "occasion" && (
          <OccasionPicker
            onBack={() => setStep("post")}
            onPick={(start) => { setText((now) => start + now); setStep("post"); }}
          />
        )}

        {step === "event" && <EventStep initial={extra} onDone={chooseExtra} onBack={() => setStep("post")} />}
        {step === "job" && <JobStep initial={extra} onDone={chooseExtra} onBack={() => setStep("post")} />}
        {step === "poll" && <PollStep initial={extra} onDone={chooseExtra} onBack={() => setStep("post")} />}
        {step === "document" && <DocumentStep initial={extra} onDone={chooseExtra} onBack={() => setStep("post")} />}

        {step === "post" && (
          <form action={formAction} className="flex min-h-0 flex-1 flex-col" noValidate>
            <input type="hidden" name="imageUrl" value={imageUrl} />
            <input type="hidden" name="visibility" value={visibility} />
            <input type="hidden" name="commentsSetting" value={commentsSetting} />
            {extra && <input type="hidden" name="kind" value={extra.kind} />}
            {extra && Object.entries(extra.fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}

            <div className="flex items-start gap-3 px-6 pt-6">
              <Avatar user={me} className="size-14 text-xl" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="flex items-center gap-1 text-xl font-semibold">{fullName(me)} <CaretDownIcon className="size-4" /></DialogTitle>
                <DialogDescription className="sr-only">Create a post</DialogDescription>
                {/* who sees the post and who may comment: the API keeps both and the feed follows them */}
                <div className="mt-1 flex flex-wrap gap-2 text-sm font-semibold">
                  <VisibilityPicker value={visibility} onChange={setVisibility} />
                  <CommentsPicker value={commentsSetting} onChange={setCommentsSetting} />
                </div>
              </div>
              <DialogClose aria-label="Close" className="-mt-2 -mr-2 rounded-full p-2 text-muted-foreground hover:bg-black/8">
                <CloseIcon className="size-6" />
              </DialogClose>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6">
              <textarea
                name="text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={t("Share your thoughts…")}
                aria-label="Share your thoughts"
                maxLength={3000}
                autoFocus
                className="mt-3 min-h-[200px] w-full resize-none text-lg outline-none placeholder:text-muted-foreground"
              />
              {imageUrl && (
                <div className="relative mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a data URL or any host */}
                  <img src={imageUrl} alt="" className="max-h-[360px] w-full rounded-lg bg-muted object-contain" />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button type="button" onClick={() => setStep("media")} aria-label="Edit picture" className="rounded-full bg-black/60 p-2 text-white hover:bg-black/80">
                      <PencilIcon className="size-5" />
                    </button>
                    <button type="button" onClick={() => setImageUrl("")} aria-label="Remove picture" className="rounded-full bg-black/60 p-2 text-white hover:bg-black/80">
                      <CloseIcon className="size-5" />
                    </button>
                  </div>
                </div>
              )}
              {extra && <ExtraPreview extra={extra} onEdit={() => setStep(extra.kind)} onRemove={() => setExtra(null)} />}
            </div>

            {/* the tools row: two icons and "+", which opens the rest; "×" folds it back */}
            <div className="flex items-center gap-1 px-4 py-3 text-muted-foreground">
              <Tool label="Add media" onClick={() => setStep("media")}><ImageIcon /></Tool>
              <Tool label="Celebrate an occasion" onClick={() => setStep("occasion")}><CelebrateIcon /></Tool>
              {/* editing a post changes its text and picture only, so these four are for new posts */}
              {moreTools && !editing && (
                <>
                  <Tool label="Create an event" onClick={() => setStep("event")}><CalendarIcon /></Tool>
                  <Tool label="Share that you're hiring" onClick={() => setStep("job")}><JobsIcon /></Tool>
                  <Tool label="Create a poll" onClick={() => setStep("poll")}><PollIcon /></Tool>
                  <Tool label="Add a document" onClick={() => setStep("document")}><DocumentIcon /></Tool>
                </>
              )}
              <Tool label={moreTools ? "Fewer tools" : "More"} onClick={() => setMoreTools(!moreTools)}>
                {moreTools ? <CloseIcon /> : <PlusIcon />}
              </Tool>
            </div>

            {error && <p className="px-6 pb-2 text-sm font-semibold text-danger" role="alert">{error}</p>}

            <div className="flex items-center justify-end gap-3 border-t px-6 py-3">
              <Tool label="Schedule post (coming soon)"><ClockIcon /></Tool>
              <Button type="submit" size="md" disabled={empty || pending} className="disabled:bg-black/8 disabled:text-black/40 disabled:opacity-100">
                {pending ? "Posting…" : submitLabel}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// one round icon in the tools row; without onClick a "coming soon" tool
function Tool({ label, onClick, children }: { label: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <TooltipButton label={label} onClick={onClick} className="flex size-12 items-center justify-center [&>svg]:size-6">
      {children}
    </TooltipButton>
  );
}
