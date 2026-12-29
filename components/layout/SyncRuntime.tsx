"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSync } from "@/hooks/useSync";
import { getSyncError } from "@/lib/offline/sync-engine";
import { SYNC_STATE } from "@/lib/offline/events";

export default function SyncRuntime({ userId }: { userId: string }) {
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const read = () => setProblem(getSyncError(userId));
    queueMicrotask(read);
    window.addEventListener(SYNC_STATE, read);
    return () => window.removeEventListener(SYNC_STATE, read);
  }, [userId]);

  useSync(userId);

  if (!problem) return null;

  return (
    <p className="nocfi-notice" role="status">
      Backup is paused. <Link href="/app/sync"><strong>See what’s wrong</strong></Link>
    </p>
  );
}
