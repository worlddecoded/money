"use client";

import { createClient } from "@/lib/supabase/client";
import { clearOfflineDeviceSession } from "@/lib/offline/device-session";

export async function logoutDevice() {
  // Immediately remove this device's offline access.
  clearOfflineDeviceSession();

  try {
    const supabase = createClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error("Supabase sign-out failed:", error);
  } finally {
    window.location.replace("/login");
  }
}