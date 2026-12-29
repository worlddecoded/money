"use client";

import { useEffect } from "react";
import { synchronizeTransactions } from "@/lib/offline/sync-engine";
import { LOCAL_CHANGE } from "@/lib/offline/events";

const RETRY_INTERVAL = 6 * 60 * 1000;
const REFRESH_AFTER = 2 * 60 * 1000;

/** Background sync: on open, after local edits, on reconnect and on return to the app. */
export function useSync(userId: string) {
  useEffect(() => {
    if (!userId) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastRun = 0;
    let stopped = false;

    const schedule = (delay: number) => {
      clearTimeout(timer);
      if (!stopped) timer = setTimeout(sync, delay);
    };

    async function sync() {
      if (stopped || !navigator.onLine) return;
      lastRun = Date.now();
      try {
        await synchronizeTransactions(userId);
      } catch (error) {
        console.warn("Sync will be retried:", error);
        schedule(RETRY_INTERVAL);
      }
    }

    const onChange = () => schedule(1500);
    const onOnline = () => schedule(0);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastRun > REFRESH_AFTER) schedule(0);
    };

    window.addEventListener(LOCAL_CHANGE, onChange);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisible);
    schedule(0);

    return () => {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener(LOCAL_CHANGE, onChange);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);
}
