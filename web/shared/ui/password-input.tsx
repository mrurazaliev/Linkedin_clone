"use client";

import { useState } from "react";
import { useT } from "@/shared/lib/i18n-client";
import { Input } from "./input";
import { EyeIcon, EyeOffIcon } from "./icons";

// a password box with an eye button on the right: click it to see what you typed, click again to hide it
export function PasswordInput(props: Omit<React.ComponentProps<"input">, "type">) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-11" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={t(visible ? "Hide password" : "Show password")}
        aria-pressed={visible}
        className="absolute inset-y-0 right-1 my-auto flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-black/8 hover:text-foreground"
      >
        {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
      </button>
    </div>
  );
}
