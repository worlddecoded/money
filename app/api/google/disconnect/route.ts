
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

    const { data: connection, error: lookupError } =
      await supabaseAdmin
        .from("google_connections")
        .select("refresh_token_encrypted")
        .eq("user_id", user.id)
        .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    if (connection?.refresh_token_encrypted) {
      try {
        const token = decryptToken(
          connection.refresh_token_encrypted
        );

        const oauth = createGoogleOAuthClient();

        await oauth.revokeToken(token);
      } catch (error) {
        console.error(
          "Google token revocation failed:",
          error
        );
      }
    }

    // Keep the database row and spreadsheet_id.
    // Clear credentials and mark the connection disconnected.
    const { error: updateError } = await supabaseAdmin
      .from("google_connections")
      .update({
        is_connected: false,
        refresh_token_encrypted: null,
        access_token_encrypted: null,
        token_expires_at: null,
        scopes: [],
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({
      success: true,
      message:
        "Google disconnected. Your existing spreadsheet has been preserved.",
    });
  } catch (error) {
    console.error(
      "Google disconnect error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to disconnect Google account",
      },
      { status: 500 }
    );
  }
}
