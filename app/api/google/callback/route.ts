
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { google } from "googleapis";

import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  createGoogleOAuthClient,
  GOOGLE_SCOPES,
} from "@/lib/google/client";
import { encryptToken } from "@/lib/google/encryption";
import { createFinanceSpreadsheet } from "@/lib/google/sheets";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is not configured");
  }

  const cookieStore = await cookies();
  // Only two fixed destinations, so this can never become an open redirect.
  const returnTo =
    cookieStore.get("nocfi_google_return")?.value === "/setup" ? "/setup" : "/app/sync";

  const redirect = (error: string) =>
    NextResponse.redirect(
      `${appUrl}${returnTo}?error=${encodeURIComponent(error)}`
    );

  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.redirect(`${appUrl}/login`);
    }

    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const oauthError = request.nextUrl.searchParams.get("error");

    const savedState = cookieStore.get("nocfi_google_state")?.value;

    cookieStore.delete("nocfi_google_state");
    cookieStore.delete("nocfi_google_return");

    if (oauthError) {
      return redirect("google_denied");
    }

    if (
      !code ||
      !state ||
      !savedState ||
      state !== savedState
    ) {
      return redirect("invalid_oauth_state");
    }

    const oauth = createGoogleOAuthClient();
    const { tokens } = await oauth.getToken(code);

    if (!tokens.access_token) {
      throw new Error("Google access token missing");
    }

    oauth.setCredentials(tokens);

    // Google lets people untick individual permissions on the consent screen.
    if (tokens.scope && !tokens.scope.includes("https://www.googleapis.com/auth/spreadsheets")) {
      return redirect("google_scope_missing");
    }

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
        .select(
          "spreadsheet_id, refresh_token_encrypted, google_email"
        )
        .eq("user_id", user.id)
        .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    // An existing spreadsheet must never be silently replaced.
    if (existingConnection?.spreadsheet_id) {
      // A different Google account requires administrator recovery.
      if (
        existingConnection.google_email &&
        existingConnection.google_email.toLowerCase() !==
          googleUser.email.toLowerCase()
      ) {
        try {
          await oauth.revokeToken(tokens.access_token);
        } catch (revokeError) {
          console.error(
            "Temporary Google authorization revocation failed:",
            revokeError
          );
        }

        return redirect("google_recovery_required");
      }

      // Verify that the original Google account can still access
      // the original NOCFI spreadsheet.
      const sheets = google.sheets({
        version: "v4",
        auth: oauth,
      });

      try {
        const verification = await sheets.spreadsheets.get({
          spreadsheetId: existingConnection.spreadsheet_id,
          fields: "spreadsheetId,properties.title",
        });

        if (
          verification.data.spreadsheetId !==
          existingConnection.spreadsheet_id
        ) {
          return redirect("google_recovery_required");
        }
      } catch (verificationError) {
        console.error(
          "Original NOCFI spreadsheet is unavailable:",
          verificationError
        );

        // Do not revoke here: it is the same Google account, so revoking would
        // also kill a token that may still work once the problem clears.
        const status = Number(
          (verificationError as { status?: number; code?: number }).status ??
            (verificationError as { code?: number }).code
        );

        return redirect(
          status === 403 || status === 404
            ? "google_recovery_required"
            : "connection_failed"
        );
      }
    }

    let spreadsheetId: string;

    if (existingConnection?.spreadsheet_id) {
      // Reuse the verified original spreadsheet.
      spreadsheetId = existingConnection.spreadsheet_id;
    } else {
      // Create a spreadsheet only for a genuine first connection.
      spreadsheetId = await createFinanceSpreadsheet(
        tokens.access_token
      );
    }

    const encryptedRefreshToken = tokens.refresh_token
      ? encryptToken(tokens.refresh_token)
      : existingConnection?.refresh_token_encrypted;

    if (!encryptedRefreshToken) {
      throw new Error(
        "Google did not provide a refresh token. " +
        "Revoke NOCFI access in your Google Account and reconnect."
      );
    }

    const connectionData = {
      user_id: user.id,
      google_email: googleUser.email,
      spreadsheet_id: spreadsheetId,
      refresh_token_encrypted: encryptedRefreshToken,
      access_token_encrypted: null,
      token_expires_at: tokens.expiry_date
        ? new Date(tokens.expiry_date).toISOString()
        : null,
      scopes: tokens.scope
        ? tokens.scope.split(" ")
        : GOOGLE_SCOPES,
      is_connected: true,
      updated_at: new Date().toISOString(),
    };

    const { error: saveError } = await supabaseAdmin
      .from("google_connections")
      .upsert(connectionData, {
        onConflict: "user_id",
      });

    if (saveError) {
      throw saveError;
    }

    return NextResponse.redirect(
      `${appUrl}${returnTo}?connected=true`
    );
  } catch (error) {
    console.error("Google callback error:", error);

    return redirect("connection_failed");
  }
}
