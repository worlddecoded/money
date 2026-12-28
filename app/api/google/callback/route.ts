
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createGoogleOAuthClient } from "@/lib/google/client";
import { encryptToken } from "@/lib/google/encryption";
import { createFinanceSpreadsheet } from "@/lib/google/sheets";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is not configured");
  }

  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.redirect(`${appUrl}/login`);
    }

    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const error = request.nextUrl.searchParams.get("error");

    const cookieStore = await cookies();
    const savedState = cookieStore.get("nocfi_google_state")?.value;

    cookieStore.delete("nocfi_google_state");

    if (error) {
      return NextResponse.redirect(
        `${appUrl}/app/sync?error=google_denied`
      );
    }

    if (!code || !state || !savedState || state !== savedState) {
      return NextResponse.redirect(
        `${appUrl}/app/sync?error=invalid_oauth_state`
      );
    }

    const oauth = createGoogleOAuthClient();
    const { tokens } = await oauth.getToken(code);

    if (!tokens.access_token) {
      throw new Error("Google access token missing");
    }

    oauth.setCredentials(tokens);

    const { google } = await import("googleapis");
    const oauth2 = google.oauth2({
      version: "v2",
      auth: oauth,
    });

    const { data: googleUser } = await oauth2.userinfo.get();

    if (!googleUser.email) {
      throw new Error("Google email not available");
    }

    const { data: existingConnection, error: lookupError } =
      await supabaseAdmin
        .from("google_connections")
        .select("spreadsheet_id, refresh_token_encrypted")
        .eq("user_id", user.id)
        .maybeSingle();

    if (lookupError) throw lookupError;

    let spreadsheetId: string;

    if (existingConnection?.spreadsheet_id) {
      spreadsheetId = existingConnection.spreadsheet_id;
    } else {
      spreadsheetId = await createFinanceSpreadsheet(tokens.access_token);
    }

    // Google may omit the refresh token on subsequent authorizations.
    // Preserve the previously saved refresh token in that case.
    const encryptedRefreshToken = tokens.refresh_token
      ? encryptToken(tokens.refresh_token)
      : existingConnection?.refresh_token_encrypted;

    if (!encryptedRefreshToken) {
      throw new Error(
        "Google did not provide offline access. Revoke NOCFI access in Google and reconnect."
      );
    }

    const connectionData = {
      user_id: user.id,
      google_email: googleUser.email,
      spreadsheet_id: spreadsheetId,
      refresh_token_encrypted: encryptedRefreshToken,
      is_connected: true,
      updated_at: new Date().toISOString(),
    };

    const { error: saveError } = await supabaseAdmin
      .from("google_connections")
      .upsert(connectionData, {
        onConflict: "user_id",
      });

    if (saveError) throw saveError;

    return NextResponse.redirect(
      `${appUrl}/app/sync?connected=true`
    );
  } catch (error) {
    console.error("Google callback error:", error);

    return NextResponse.redirect(
      `${appUrl}/app/sync?error=connection_failed`
    );
  }
}
