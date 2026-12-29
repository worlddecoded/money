/** Turns technical failures into messages a person can act on. Raw errors never reach the screen. */
export const OFFLINE_MESSAGE = "Your internet connection is unavailable. Please try again.";
export const SERVER_MESSAGE = "Something went wrong on our side. Please try again in a moment.";

export function isNetworkError(error: unknown) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  const e = error as { name?: string; message?: string; status?: number } | null;
  return (
    e?.name === "AuthRetryableFetchError" ||
    e?.status === 0 ||
    /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(e?.message ?? "")
  );
}

export function authErrorMessage(error: unknown, fallback = SERVER_MESSAGE) {
  if (isNetworkError(error)) return OFFLINE_MESSAGE;
  const e = error as { code?: string; message?: string; status?: number } | null;
  const text = `${e?.code ?? ""} ${e?.message ?? ""}`.toLowerCase();

  if (/invalid_credentials|invalid login/.test(text)) return "Incorrect email or password.";
  if (/email_not_confirmed|not confirmed/.test(text)) return "Confirm your email address first. Check your inbox for the link.";
  if (/user_already_exists|already registered/.test(text)) return "An account with this email already exists. Sign in instead.";
  if (/same_password|different from the old/.test(text)) return "Choose a password you haven’t used before.";
  if (/weak_password/.test(text)) return "That password is too easy to guess. Choose a stronger one.";
  if (e?.status === 429 || /rate limit|over_email_send/.test(text)) return "Too many attempts. Wait a few minutes, then try again.";
  return fallback;
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function emailError(value: string) {
  if (!value.trim()) return "Please enter your email address.";
  if (!isEmail(value.trim())) return "Please enter a valid email address.";
  return "";
}

export function newPasswordError(value: string) {
  if (!value) return "Please enter a password.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (value.length > 72) return "Use 72 characters or fewer.";
  return "";
}

/** Local calendar date (toISOString would give yesterday just after midnight in Nigeria). */
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
