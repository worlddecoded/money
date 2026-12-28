
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { synchronizeTransactions } from "@/lib/offline/sync-engine";
import { getSyncStatus } from "@/lib/offline/status";

const RETRY_INTERVAL = 6 * 60 * 1000;

export function useSync(userId: string) {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : false
  );
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastError, setLastError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const running = useRef(false);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);

  const refreshStatus = useCallback(async () => {
    if (!userId) return;

    const status = await getSyncStatus(userId);

    if (!mounted.current) return;

    setOnline(status.online);
    setPending(status.pending);

    return status;
  }, [userId]);

  const stopRetry = useCallback(() => {
    if (retryTimer.current) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
  }, []);

  const scheduleRetry = useCallback(() => {
    stopRetry();

    if (!navigator.onLine || !userId) return;

    retryTimer.current = setTimeout(() => {
      void sync();
    }, RETRY_INTERVAL);
  }, [stopRetry, userId]);

  const sync = useCallback(async () => {
    if (!userId || !navigator.onLine || running.current) return;

    running.current = true;
    stopRetry();

    setSyncing(true);
    setLastError("");

    try {
      const result = await synchronizeTransactions(userId);

      if (result.syncedAt) {
        setLastSyncedAt(result.syncedAt);
      }

      const status = await refreshStatus();

      // Stop checking when every pending change has been synchronized.
      if (status && status.pending > 0) {
        scheduleRetry();
      }
    } catch (error) {
      setLastError(
        error instanceof Error
          ? error.message
          : "Google Sheets synchronization failed."
      );

      // Retry failed synchronization after six minutes.
      scheduleRetry();
    } finally {
      running.current = false;
      setSyncing(false);
      await refreshStatus();
    }
  }, [userId, stopRetry, refreshStatus, scheduleRetry]);

  useEffect(() => {
    if (!userId) return;

    mounted.current = true;

    const onlineHandler = () => {
      setOnline(true);
      stopRetry();
      void sync();
    };

    const offlineHandler = () => {
      setOnline(false);
      stopRetry();
    };

    const focusHandler = () => {
      void refreshStatus();
    };

    window.addEventListener("online", onlineHandler);
    window.addEventListener("offline", offlineHandler);
    window.addEventListener("focus", focusHandler);

    void refreshStatus().then((status) => {
      if (status && status.pending > 0 && navigator.onLine) {
        void sync();
      }
    });

    return () => {
      mounted.current = false;
      stopRetry();
      window.removeEventListener("online", onlineHandler);
      window.removeEventListener("offline", offlineHandler);
      window.removeEventListener("focus", focusHandler);
    };
  }, [userId, sync, refreshStatus, stopRetry]);

  return {
    online,
    pending,
    syncing,
    lastError,
    lastSyncedAt,
    sync,
    refreshStatus,
  };
}
