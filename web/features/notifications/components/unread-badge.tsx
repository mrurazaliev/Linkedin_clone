"use client";

import { useEffect, useState } from "react";
import { CountBadge } from "@/shared/ui/badge";
import { unreadCount } from "../actions";
import { READ_ALL_EVENT } from "./mark-all-read";

// red number on the Notifications icon: asks the server now and then every 10 seconds
export function UnreadBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function check() {
      // a hidden tab doesn't need the number; it checks again when it's back
      if (document.visibilityState === "hidden") return;
      try {
        setCount(await unreadCount());
      } catch {
        // the API is down for a moment: keep the last number, try again on the next tick
      }
    }
    const onReadAll = () => setCount(0);

    check();
    const timer = setInterval(check, 10_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener(READ_ALL_EVENT, onReadAll);
    // leaving the app (or logging out) stops the checks
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener(READ_ALL_EVENT, onReadAll);
    };
  }, []);

  return <CountBadge count={count} />; // hidden at 0, "9+" above 9
}
