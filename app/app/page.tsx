"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import LocalDashboard from "@/components/dashboard/LocalDashboard";
import { createClient } from "@/lib/supabase/client";
import {
  getOfflineDeviceSession,
  saveOfflineDeviceSession,
} from "@/lib/offline/device-session";

type DashboardState = {
  userId: string;
  userName: string;
  currency: string;
};

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardState | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function initialize() {
      // Always try the saved device session first.
      const localSession = getOfflineDeviceSession();

      if (localSession && active) {
        setDashboard({
          userId: localSession.userId,
          userName: localSession.email?.split("@")[0] || "User",
          currency: "NGN",
        });
        setReady(true);
      }

      // Supabase is optional here. Never block the dashboard on it.
      if (navigator.onLine) {
        try {
          const supabase = createClient();
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user && active) {
            const user = session.user;

            saveOfflineDeviceSession(
              user.id,
              user.email ?? null
            );

            let userName =
              user.user_metadata?.full_name ||
              user.email?.split("@")[0] ||
              "User";

            let currency = "NGN";

            try {
              const { data: profile } = await supabase
                .from("profiles")
                .select("full_name,currency")
                .eq("id", user.id)
                .maybeSingle();

              if (profile?.full_name) {
                userName = profile.full_name;
              }

              if (profile?.currency) {
                currency = profile.currency;
              }
            } catch {
              // Use local/default values if the profile cannot be fetched.
            }

            if (active) {
              setDashboard({
                userId: user.id,
                userName,
                currency,
              });
            }
          }
        } catch (error) {
          console.warn(
            "Online account refresh unavailable. Using device session.",
            error
          );
        }
      }

      if (active) {
        setReady(true);
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <main className="p-6">
        Opening NOCFI...
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">NOCFI</h1>
        <p>
          No saved device session was found. Connect to the internet
          and sign in to access your account on this device.
        </p>
        <Link href="/login" className="underline">
          Go to login
        </Link>
      </main>
    );
  }

  return (
    <LocalDashboard
      userId={dashboard.userId}
      userName={dashboard.userName}
      currency={dashboard.currency}
      openingBalance={0}
    />
  );
}