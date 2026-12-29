"use client";

import { useEffect, useState } from "react";
import { getOfflineDeviceSession } from "@/lib/offline/device-session";

export function useDeviceSession() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => queueMicrotask(() => {
    const session = getOfflineDeviceSession();

    if (session) {
      setUserId(session.userId);
      setEmail(session.email);
    }

    setReady(true);
  }), []);

  return { userId, email, ready };
}