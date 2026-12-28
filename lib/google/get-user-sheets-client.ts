
import { google } from "googleapis";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createGoogleOAuthClient } from "./client";
import { decryptToken } from "./encryption";

export async function getUserSheetsClient(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("google_connections")
    .select(
      "spreadsheet_id, refresh_token_encrypted, is_connected"
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Google connection lookup failed:", error);
    throw new Error("Could not retrieve your Google connection.");
  }

  if (!data?.is_connected || !data.spreadsheet_id) {
    throw new Error(
      "Connect Google Sheets before backing up transactions."
    );
  }

  if (!data.refresh_token_encrypted) {
    throw new Error(
      "Google authorization expired. Reconnect your Google account."
    );
  }

  const refreshToken = decryptToken(data.refresh_token_encrypted);

  const oauth = createGoogleOAuthClient();

  oauth.setCredentials({
    refresh_token: refreshToken,
  });

  const { token } = await oauth.getAccessToken();

  if (!token) {
    throw new Error(
      "Google authorization expired. Reconnect your Google account."
    );
  }

  oauth.setCredentials({
    refresh_token: refreshToken,
    access_token: token,
  });

  return {
    sheets: google.sheets({
      version: "v4",
      auth: oauth,
    }),
    spreadsheetId: data.spreadsheet_id,
  };
}
