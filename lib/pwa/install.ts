export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __nocfiInstallPrompt?: InstallPromptEvent | null;
    __nocfiInstalled?: boolean;
  }
}

export type Platform = "ios" | "android" | "desktop";

/** True only when this window itself was opened as an installed app. */
export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function getPlatform(): Platform {
  const ua = navigator.userAgent;
  // iPadOS identifies as a Mac, but has a touch screen.
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function isIosSafari() {
  return !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|; wv\)/.test(navigator.userAgent);
}
