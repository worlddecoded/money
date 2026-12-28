
const DEVICE_SESSION_KEY = "nocfi_device_session";

export type OfflineDeviceSession = {
  userId: string;
  email: string | null;
  authorizedAt: string;
};

export function saveOfflineDeviceSession(
  userId: string,
  email: string | null
): void {
  if (typeof window === "undefined" || !userId) return;

  const session: OfflineDeviceSession = {
    userId,
    email,
    authorizedAt: new Date().toISOString(),
  };

  localStorage.setItem(DEVICE_SESSION_KEY, JSON.stringify(session));
}

export function getOfflineDeviceSession(): OfflineDeviceSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(DEVICE_SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as OfflineDeviceSession;

    if (
      typeof session.userId !== "string" ||
      !session.userId ||
      typeof session.authorizedAt !== "string"
    ) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function clearOfflineDeviceSession(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(DEVICE_SESSION_KEY);
}
