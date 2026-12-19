"use client";

import { useActionState, useRef, useState } from "react";
import type { FormState, Profile } from "@/shared/api/types";
import { shrinkImage } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Cover } from "@/shared/ui/cover";
import { CameraIcon, TrashIcon } from "@/shared/ui/icons";
import { Modal } from "@/shared/ui/modal";
import { useT } from "@/shared/lib/i18n-client";
import { updateProfile } from "../actions";

type Kind = "avatar" | "cover";

// What each picture needs: the form field, how small we make it before sending, and the modal title
const KINDS = {
  avatar: { field: "avatarUrl", maxSide: 400, title: "Profile photo" },
  cover: { field: "coverUrl", maxSide: 1600, title: "Background photo" },
} as const;

// On my own profile the photo and the cover are buttons, like LinkedIn: a click opens a window
// with the picture big, "Upload photo" and "Delete". Someone else's profile shows plain pictures.
export function PictureEditor({ profile, kind, className }: { profile: Profile; kind: Kind; className?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const label = t(kind === "avatar" ? "Change profile photo" : "Change background photo");

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} title={label}
        className={cn("group relative block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", kind === "avatar" ? "rounded-full" : "w-full", className)}>
        {kind === "avatar"
          ? <Avatar user={profile} className="size-full border-4 border-white text-3xl sm:text-5xl" />
          : <Cover url={profile.coverUrl} seed={profile.id} className="h-24 sm:h-50" />}
        {/* a dark veil with a camera on hover, so it is clear the picture can be changed */}
        <span className={cn("absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-opacity group-hover:bg-black/30 group-hover:opacity-100 group-focus-visible:opacity-100",
          kind === "avatar" && "rounded-full border-4 border-transparent")}>
          <CameraIcon className="size-8" />
        </span>
      </button>
      {open && <PictureModal profile={profile} kind={kind} onClose={() => setOpen(false)} />}
    </>
  );
}

function PictureModal({ profile, kind, onClose }: { profile: Profile; kind: Kind; onClose: () => void }) {
  const t = useT();
  const { field, maxSide, title } = KINDS[kind];
  const [picture, setPicture] = useState(profile[field] ?? "");
  const [readError, setReadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  // the same action as "Edit intro": it needs the whole intro, so the other fields go along unchanged
  const [state, formAction, pending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await updateProfile(prev, formData);
    if (!result) onClose();
    return result;
  }, null);

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again
    if (!file) return;
    setReadError("");
    try {
      setPicture(await shrinkImage(file, maxSide));
    } catch (problem) {
      setReadError(problem instanceof Error ? problem.message : "Couldn't read this picture");
    }
  }

  const error = readError || state?.errors?.[field] || state?.message;
  const changed = picture !== (profile[field] ?? "");

  return (
    <Modal title={t(title)} onClose={onClose} className="sm:max-w-2xl">
      <form action={formAction} className="space-y-5">
        {(["firstName", "lastName", "headline", "location", "about", "avatarUrl", "coverUrl"] as const).map((name) => (
          <input key={name} type="hidden" name={name} value={name === field ? picture : profile[name] ?? ""} />
        ))}

        {kind === "avatar" ? (
          <Avatar user={{ ...profile, avatarUrl: picture }} className="mx-auto size-56 text-6xl" />
        ) : (
          <Cover url={picture} seed={profile.id} className="aspect-[4/1] w-full rounded-lg" />
        )}
        {error && <p className="text-center text-sm font-semibold text-danger" role="alert">{error}</p>}

        <div className="flex flex-wrap items-center gap-2 border-t pt-4">
          <Button type="button" variant="ghost" onClick={() => fileRef.current?.click()}>
            <CameraIcon className="size-5" /> {t("Upload photo")}
          </Button>
          {picture && (
            <Button type="button" variant="ghost" onClick={() => setPicture("")}>
              <TrashIcon className="size-5" /> {t("Delete")}
            </Button>
          )}
          <Button type="submit" className="ml-auto" disabled={!changed || pending}>{pending ? t("Saving…") : t("Save")}</Button>
        </div>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFile} className="hidden" />
      </form>
    </Modal>
  );
}
