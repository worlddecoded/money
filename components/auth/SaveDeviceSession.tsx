"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { saveOfflineDeviceSession } from "@/lib/offline/device-session";

export default function SaveDeviceSession() {
  useEffect(() => {
    const supabase = createClient();

    async function saveSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        saveOfflineDeviceSession(
          session.user.id,
          session.user.email ?? null
        );
      }
    }

    void saveSession();
  }, []);

  return null;
}