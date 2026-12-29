"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const hadWorker = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker
      .register("/service-worker.js", { updateViaCache: "none" })
      .then(async (registration) => {
        if (!navigator.onLine) return;
        await registration.update().catch(() => undefined);
        const ready = await navigator.serviceWorker.ready;
        if (hadWorker) ready.active?.postMessage("refresh-shell");
      })
      .catch((error) => console.warn("Service worker registration failed:", error));
  }, []);

  return null;
}
