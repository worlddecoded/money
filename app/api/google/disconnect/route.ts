import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createGoogleOAuthClient } from "@/lib/google/client";
import { decryptToken } from "@/lib/google/encryption";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: connection, error } = await supabaseAdmin
      .from("google_connections")
      .select("refresh_token_encrypted")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (connection?.refresh_token_encrypted) {
      try {
        const token = decryptToken(
          connection.refresh_token_encrypted
        );

        const oauth = createGoogleOAuthClient();

        await oauth.revokeToken(token);
      } catch (error) {
        console.error("Google token revocation failed:", error);
      }
    }

    const { error: deleteError } = await supabaseAdmin
      .from("google_connections")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) throw deleteError;

    return NextResponse.json({
      success: true,
      message: "Google account disconnected",
    });
  } catch (error) {
    console.error("Google disconnect error:", error);

    return NextResponse.json(
      { error: "Unable to disconnect Google account" },
      { status: 500 }
    );
  }
}