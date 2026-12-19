"use client";

import { useRef, useState } from "react";
import { shrinkImage } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Button } from "./button";
import { ImageIcon } from "./icons";

type Props = {
  name: string; // the form field: it carries the picture as data:image/jpeg;base64 (or the old link)
  defaultValue: string;
  shape: "round" | "wide"; // a profile photo or a cover
  maxSide: number; // the picture is made smaller to this many pixels before sending
};

// "Upload from computer" for a picture inside a form: preview, choose a file, remove it
export function PictureInput({ name, defaultValue, shape, maxSide }: Props) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again
    if (!file) return;
    setError("");
    try {
      setValue(await shrinkImage(file, maxSide));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Couldn't read this picture");
    }
  }

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={value} />
      <div
        className={cn("flex shrink-0 items-center justify-center overflow-hidden bg-muted bg-cover bg-center text-muted-foreground",
          shape === "round" ? "size-20 rounded-full" : "h-20 w-40 rounded-lg")}
        style={value ? { backgroundImage: `url(${value})` } : undefined}
      >
        {!value && <ImageIcon className="size-8" />}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>Upload from computer</Button>
          {value && <Button type="button" variant="ghost" onClick={() => setValue("")}>Remove</Button>}
        </div>
        {error && <p className="text-sm font-semibold text-danger" role="alert">{error}</p>}
      </div>
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFile} className="hidden" />
    </div>
  );
}
