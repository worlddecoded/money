import type { User } from "@supabase/supabase-js";

/** app_metadata can only be written with the service role, so users cannot self-mark setup. */
export const SETUP_FLAG = "nocfi_setup_completed_at";

export function isSetupComplete(user: User) {
  return Boolean(user.app_metadata?.[SETUP_FLAG]);
}
