"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/client";
import {
  getOfflineDeviceSession,
  saveOfflineDeviceSession,
} from "@/lib/offline/device-session";

export default function OfflineAppGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function initialize() {
      // Restore the previous device session immediately.
      const localSession = getOfflineDeviceSession();

      if (localSession && active) {
        setUserId(localSession.userId);
        setReady(true);
      }

      // Refresh the local session when Supabase is available.
      if (navigator.onLine) {
        try {
          const supabase = createClient();

          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user && active) {
            saveOfflineDeviceSession(
              session.user.id,
              session.user.email ?? null
            );

            setUserId(session.user.id);
            setReady(true);
          }
        } catch (error) {
          console.error("Online session check failed:", error);
        }
      }

      if (active) setReady(true);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return <main className="p-6">Opening NOCFI...</main>;
  }

  if (!userId) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">NOCFI</h1>
          <p className="mt-3">
            Sign in online once to enable offline access on this device.
          </p>
          <a href="/login" className="mt-4 inline-block underline">
            Sign in
          </a>
        </div>
      </main>
    );
  }

  return <AppShell userId={userId}>{children}</AppShell>;
}