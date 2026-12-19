"use client";

import { useRef, useState } from "react";
import { Button } from "@/shared/ui/button";
import { CloseIcon, CopyIcon, PencilIcon, PlusIcon, TrashIcon, UserIcon } from "@/shared/ui/icons";

// a phone photo can be 5+ MB; we draw it again at most 1600 px wide as a JPEG, so it fits in the post (well under 2 MB)
const MAX_SIDE = 1600;

function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read this file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("This file is not a picture"));
      img.onload = () => {
        const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

type Props = { imageUrl: string; onDone: (url: string) => void; onBack: () => void; onClose: () => void };

// LinkedIn's "Editor": empty it asks to choose a file; with a picture it shows it big, "1 of 1" and the
// small tools on the right. "Next" puts the picture into the post
export function MediaEditor({ imageUrl, onDone, onBack, onClose }: Props) {
  const [picture, setPicture] = useState(imageUrl);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be chosen again after "delete"
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose a picture: JPG, PNG, GIF or WebP.");
      return;
    }
    setLoading(true);
    try {
      setPicture(await shrinkImage(file));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't open this picture");
    } finally {
      setLoading(false);
    }
  }

  const choose = () => fileInput.current?.click();

  return (
    <>
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h2 className="text-xl font-semibold">Editor</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-muted-foreground hover:bg-black/8">
          <CloseIcon className="size-6" />
        </button>
      </div>
      <input ref={fileInput} type="file" accept="image/*" onChange={onFile} className="hidden" />

      {picture ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
          <div className="flex flex-1 flex-col items-center gap-4 bg-[#f4f6f9] p-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL or any host */}
            <img src={picture} alt="" className="max-h-[360px] max-w-full object-contain" />
            <div className="flex gap-6 text-foreground">
              <button type="button" disabled title="Edit (coming soon)" aria-label="Edit"><PencilIcon className="size-6" /></button>
              <button type="button" disabled title="Tag people (coming soon)" aria-label="Tag people"><UserIcon className="size-6" /></button>
              <button type="button" disabled title="Alternative text (coming soon)" aria-label="Alternative text"
                className="rounded border-2 border-current px-1 text-[11px] leading-4 font-bold">ALT</button>
            </div>
          </div>
          <div className="flex flex-col gap-4 p-6 md:w-[280px]">
            <p className="text-lg text-muted-foreground">1 of 1</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL or any host */}
            <img src={picture} alt="" className="h-24 w-36 rounded-lg object-cover ring-2 ring-foreground" />
            <div className="flex items-center gap-4">
              <button type="button" disabled title="Duplicate (one picture per post)" aria-label="Duplicate" className="p-2 text-muted-foreground"><CopyIcon className="size-6" /></button>
              <button type="button" onClick={() => setPicture("")} title="Delete" aria-label="Delete picture" className="rounded-full p-2 hover:bg-black/8"><TrashIcon className="size-6" /></button>
              <button type="button" onClick={choose} title="Choose another picture" aria-label="Choose another picture"
                className="flex size-14 items-center justify-center rounded-full ring-1 ring-black/60 hover:bg-black/8"><PlusIcon className="size-7" /></button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <EmptyPicture />
          <h3 className="mt-4 text-xl font-semibold">Select files to begin</h3>
          <p className="text-base text-muted-foreground">Share images in your post.</p>
          <Button size="md" onClick={choose} disabled={loading} className="mt-2">{loading ? "Opening…" : "Upload from computer"}</Button>
        </div>
      )}

      {error && <p className="px-6 pb-2 text-sm font-semibold text-danger" role="alert">{error}</p>}

      <div className="flex justify-end gap-2 border-t px-6 py-3">
        <Button variant="outline" size="md" onClick={onBack} className="text-muted-foreground ring-black/60 hover:bg-black/5">Back</Button>
        <Button size="md" onClick={() => onDone(picture)} disabled={!picture}>Next</Button>
      </div>
    </>
  );
}

// our own small drawing for the empty editor: a desk with a screen and a plant
function EmptyPicture() {
  return (
    <svg viewBox="0 0 200 140" className="w-48" aria-hidden>
      <path d="M150 10a60 60 0 0 1 0 120H110V10z" fill="#dde6ea" />
      <rect x="70" y="30" width="60" height="40" rx="3" fill="#38434f" />
      <rect x="74" y="34" width="52" height="32" fill="#fff" />
      <rect x="78" y="38" width="20" height="4" fill="#70b5f9" />
      <rect x="78" y="46" width="44" height="16" fill="#e8f3ff" />
      <rect x="96" y="70" width="8" height="8" fill="#38434f" />
      <rect x="60" y="78" width="110" height="5" fill="#c4b9a8" />
      <path d="M150 78c0-14 4-22 10-28m-10 28c0-10-6-16-12-18" stroke="#6dae4f" strokeWidth="3" fill="none" />
      <rect x="146" y="70" width="10" height="8" rx="2" fill="#df704d" />
      <circle cx="40" cy="52" r="9" fill="#5a3a2a" />
      <path d="M30 64h20l4 30H28z" fill="#c0563a" />
      <path d="M30 94h26l14 24h-8l-12-16H32z" fill="#d9a441" />
      <path d="M26 96v34M48 96v34M24 104h28" stroke="#d59a5a" strokeWidth="3" />
    </svg>
  );
}
