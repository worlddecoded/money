"use server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type NameState = { saved?: string; error?: string };

export async function saveFullName(_previous: NameState, formData: FormData): Promise<NameState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  if (fullName.length < 2 || fullName.length > 100) return { error: "Enter a name between 2 and 100 characters." };

  const failed = { error: "We couldn’t save your name. Please try again." };
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Please sign in again to save your name." };

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing?.full_name?.trim()) return { error: "Your full name is already saved and can’t be changed here." };

    // Use the verified user's ID; never accept a user ID from the form.
    const { error } = await supabaseAdmin
      .from("profiles").upsert({ id: user.id, full_name: fullName }, { onConflict: "id" });
    if (error) throw error;
    return { saved: fullName };
  } catch (error) {
    console.error("Saving profile name failed:", error);
    return failed;
  }
}
