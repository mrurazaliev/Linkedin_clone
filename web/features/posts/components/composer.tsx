"use client";

import { useActionState, useState } from "react";
import type { FormState, UserCard } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { TooltipButton } from "@/shared/ui/tooltip-button";
import {
  CalendarIcon, CaretDownIcon, CelebrateIcon, ClockIcon, CloseIcon, CommentIcon, DocumentIcon, EyeIcon,
  ImageIcon, JobsIcon, PencilIcon, PlusIcon, PollIcon, TwoRingsIcon,
} from "@/shared/ui/icons";
import { MediaEditor } from "./media-editor";
import { OccasionPicker } from "./occasion-picker";

type Step = "post" | "media" | "occasion";

type Props = {
  me: UserCard;
  // createPost, or updatePost for one post: null = saved
  save: (prev: FormState, formData: FormData) => Promise<FormState>;
  onClose: () => void;
  initial?: { text: string; imageUrl: string }; // when editing
  startWith?: Step; // "Photo" on the Start a post card opens the media editor first
  submitLabel?: string;
};

// LinkedIn's post window: me on top, a big text box, the tools row, "Post" at the bottom right.
// It has three screens: the post itself, the media editor and "Choose an occasion"
export function Composer({ me, save, onClose, initial, startWith = "post", submitLabel = "Post" }: Props) {
  const [step, setStep] = useState<Step>(startWith);
  const [text, setText] = useState(initial?.text ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [moreTools, setMoreTools] = useState(false);
  const [tipOpen, setTipOpen] = useState(!initial);

  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await save(prev, formData);
    if (!result) onClose();
    return result;
  }, null);

  const empty = !text.trim() && !imageUrl;
  const error = state?.errors?.text ?? state?.errors?.imageUrl ?? state?.message;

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
            onDone={(url) => { setImageUrl(url); setStep("post"); }}
          />
        )}

        {step === "occasion" && (
          <OccasionPicker
            onBack={() => setStep("post")}
            onPick={(start) => { setText((now) => start + now); setStep("post"); }}
          />
        )}

        {step === "post" && (
          <form action={formAction} className="flex min-h-0 flex-1 flex-col" noValidate>
            <input type="hidden" name="imageUrl" value={imageUrl} />

            <div className="flex items-start gap-3 px-6 pt-6">
              <Avatar user={me} className="size-14 text-xl" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="flex items-center gap-1 text-xl font-semibold">{fullName(me)} <CaretDownIcon className="size-4" /></DialogTitle>
                <DialogDescription className="sr-only">Create a post</DialogDescription>
                {/* how LinkedIn's audience pills look; every post here is public, so they only show it */}
                <div className="mt-1 flex flex-wrap gap-2 text-sm font-semibold">
                  <span className="flex items-center gap-1.5 rounded-full bg-black/8 px-3 py-1"><EyeIcon className="size-4" /> Post to Anyone <CaretDownIcon className="size-3" /></span>
                  <span className="flex items-center gap-1.5 rounded-full bg-black/8 px-3 py-1"><CommentIcon className="size-4" /> Comments: Anyone <CaretDownIcon className="size-3" /></span>
                  <span className="hidden items-center gap-1.5 rounded-full bg-black/8 px-3 py-1 sm:flex"><TwoRingsIcon className="size-4" /> Add collaborators</span>
                </div>
              </div>
              <DialogClose aria-label="Close" className="-mt-2 -mr-2 rounded-full p-2 text-muted-foreground hover:bg-black/8">
                <CloseIcon className="size-6" />
              </DialogClose>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6">
              {tipOpen && (
                <div className="mt-4 flex items-start gap-3 rounded-lg bg-[#f6f9fc] px-4 py-3">
                  <p className="flex-1">Collaborative posts are coming! Team up to get your post in front of more people.</p>
                  <button type="button" onClick={() => setTipOpen(false)} aria-label="Hide tip" className="rounded-full p-1 hover:bg-black/8">
                    <CloseIcon className="size-5" />
                  </button>
                </div>
              )}
              <textarea
                name="text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="What do you want to talk about?"
                aria-label="What do you want to talk about?"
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
            </div>

            {/* the tools row: two icons and "+", which opens the rest; "×" folds it back */}
            <div className="flex items-center gap-1 px-4 py-3 text-muted-foreground">
              <Tool label="Add media" onClick={() => setStep("media")}><ImageIcon /></Tool>
              <Tool label="Celebrate an occasion" onClick={() => setStep("occasion")}><CelebrateIcon /></Tool>
              {moreTools && (
                <>
                  <Tool label="Create an event (coming soon)"><CalendarIcon /></Tool>
                  <Tool label="Share that you're hiring (coming soon)"><JobsIcon /></Tool>
                  <Tool label="Create a poll (coming soon)"><PollIcon /></Tool>
                  <Tool label="Add a document (coming soon)"><DocumentIcon /></Tool>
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
