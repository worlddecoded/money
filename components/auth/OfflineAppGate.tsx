"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/client";
import { getOfflineDeviceSession, saveOfflineDeviceSession } from "@/lib/offline/device-session";
import { cacheSetup, getCachedSetup } from "@/lib/setup/status";

type State = { view: "loading" | "signed-out" | "finish-setup" } | { view: "ready"; userId: string };

/**
 * Guards /app. A device that has already seen "setup complete" opens immediately
 * with no network request, so offline start-up never depends on Supabase or Google.
 */
export default function OfflineAppGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ view: "loading" });

  useEffect(() => {
    let active = true;
    const show = (next: State) => active && setState(next);

    async function initialize() {
      let session = getOfflineDeviceSession();

      if (!session && navigator.onLine) {
        try {
          const { data } = await createClient().auth.getSession();
          if (data.session?.user) {
            saveOfflineDeviceSession(data.session.user.id, data.session.user.email ?? null);
            session = getOfflineDeviceSession();
          }
        } catch (error) {
          console.warn("Online session check failed:", error);
        }
      }

      if (!session) {
        if (navigator.onLine) window.location.replace("/login");
        else show({ view: "signed-out" });
        return;
      }

      const { userId } = session;
      const cached = getCachedSetup(userId);

      if (cached === "complete") return show({ view: "ready", userId });

      // Unknown (signed in before setup existed) is allowed through when we can't check.
      const fallback = () => show(cached === "incomplete" ? { view: "finish-setup" } : { view: "ready", userId });
      if (!navigator.onLine) return fallback();

      try {
        const response = await fetch("/api/setup/status", {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        });
        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }
        const body = await response.json();
        if (!response.ok || !body.success) throw new Error(body.error);

        cacheSetup(body.data.userId, body.data.completed);
        if (body.data.completed) show({ view: "ready", userId: body.data.userId });
        else window.location.replace("/setup");
      } catch (error) {
        console.warn("Setup status unavailable:", error);
        fallback();
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  if (state.view === "ready") return <AppShell userId={state.userId}>{children}</AppShell>;

  if (state.view === "loading") {
    return (
      <main className="nocfi-gate" role="status">
        <p>Opening NOCFI…</p>
      </main>
    );
  }

  return (
    <main className="nocfi-gate">
      <h1>NOCFI</h1>
      <p>
        {state.view === "signed-out"
          ? "Sign in online once to enable offline access on this device."
          : "Your setup isn’t finished yet. Connect to the internet to complete it."}
      </p>
      <a href={state.view === "signed-out" ? "/login" : "/setup"}>
        {state.view === "signed-out" ? "Sign in" : "Continue setup"}
      </a>
    </main>
  );
}
