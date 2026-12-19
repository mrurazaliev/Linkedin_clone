"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/shared/ui/card";
import { ClockIcon } from "@/shared/ui/icons";
import { useT } from "@/shared/lib/i18n-client";

// LinkedIn's "Recent job searches". Kept in this browser only (localStorage): they are just shortcuts
const KEY = "linkup.recentJobSearches";

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

// call on the results page: puts this search first, keeps the last 5
export function RememberSearch({ q }: { q: string }) {
  useEffect(() => {
    const words = q.trim();
    if (!words) return;
    const list = [words, ...read().filter((item) => item !== words)].slice(0, 5);
    localStorage.setItem(KEY, JSON.stringify(list));
  }, [q]);
  return null;
}

export function RecentSearches() {
  const t = useT();
  const [list, setList] = useState<string[]>([]);
  useEffect(() => setList(read()), []);
  if (!list.length) return null;

  function clear() {
    localStorage.removeItem(KEY);
    setList([]);
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{t("Recent job searches")}</h2>
        <button type="button" onClick={clear} className="rounded px-2 py-1 font-semibold text-muted-foreground hover:bg-black/5">{t("Clear")}</button>
      </div>
      <ul className="mt-3">
        {list.map((words) => (
          <li key={words}>
            <Link href={`/jobs?q=${encodeURIComponent(words)}`} className="flex items-center gap-3 rounded px-1 py-2 hover:bg-black/5">
              <ClockIcon className="size-6 text-muted-foreground" />
              <span className="font-semibold">{words}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
