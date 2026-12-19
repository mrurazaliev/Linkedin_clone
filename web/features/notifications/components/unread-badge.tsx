"use client";

import { useEffect, useState } from "react";
import { CountBadge } from "@/shared/ui/badge";
import { unreadCount } from "../actions";
import { READ_ALL_EVENT } from "./mark-all-read";

export function UnreadBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function check() {
      if (document.visibilityState === "hidden") return;
      try {
        setCount(await unreadCount());
      } catch {
      }
    }
    const onReadAll = () => setCount(0);

    check();
    const timer = setInterval(check, 10_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener(READ_ALL_EVENT, onReadAll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener(READ_ALL_EVENT, onReadAll);
    };
  }, []);

  return <CountBadge count={count} />;
}
