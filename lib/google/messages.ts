export const ADMIN_EMAIL = "worlddecoded90@gmail.com";

export const GOOGLE_ERRORS: Record<string, string> = {
  google_denied: "Google access was not granted. Tap Connect and allow access to continue.",
  google_scope_missing: "NOCFI needs permission for Google Sheets. Connect again and keep that box ticked.",
  invalid_oauth_state: "That sign-in attempt expired. Please connect again.",
  google_recovery_required: `We couldn’t reach your original NOCFI spreadsheet with this account. Use the same Google account as before. If the account or spreadsheet is lost or deleted, contact ${ADMIN_EMAIL} to recover it. NOCFI will not create a replacement.`,
  connection_failed: "Your Google account could not be connected. Please try again.",
};

export const googleErrorMessage = (code: string) => GOOGLE_ERRORS[code] ?? GOOGLE_ERRORS.connection_failed;
