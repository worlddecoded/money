/** Device cache of the account's setup status. Supabase app_metadata is the source of truth. */
export type CachedSetup = "complete" | "incomplete" | null;

const key = (userId: string) => `nocfi_setup:${userId}`;

export function getCachedSetup(userId: string): CachedSetup {
  try {
    const value = localStorage.getItem(key(userId));
    return value === "complete" || value === "incomplete" ? value : null;
  } catch {
    return null;
  }
}

export function cacheSetup(userId: string, complete: boolean) {
  try {
    localStorage.setItem(key(userId), complete ? "complete" : "incomplete");
  } catch {
    // Without storage the status is simply re-checked online next time.
  }
}

export type SetupStatus = {
  userId: string;
  email: string | null;
  completed: boolean;
  google: { connected: boolean; email: string | null; hasSpreadsheet: boolean };
};
