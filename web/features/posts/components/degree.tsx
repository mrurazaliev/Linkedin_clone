"use client";

import { useT } from "@/shared/lib/i18n-client";

export function Degree({ degree }: { degree: "you" | "1st" | "2nd" }) {
  const t = useT();
  return <span className="text-muted-foreground"> • {degree === "you" ? t("You") : t(degree)}</span>;
}
