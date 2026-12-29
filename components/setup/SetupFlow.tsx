"use client";

import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import InstallNocfi, { type InstallMethod } from "@/components/pwa/InstallNocfi";
import { saveOfflineDeviceSession } from "@/lib/offline/device-session";
import { logoutDevice } from "@/lib/offline/logout";
import { cacheSetup, type SetupStatus } from "@/lib/setup/status";
import { ADMIN_EMAIL, googleErrorMessage } from "@/lib/google/messages";
import { OFFLINE_MESSAGE, SERVER_MESSAGE, isNetworkError } from "@/lib/errors";

export default function SetupFlow() {
  const [status, setStatus] = useState<SetupStatus | null>(null);
  const [loadError, setLoadError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [method, setMethod] = useState<InstallMethod | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [connecting, setConnecting] = useState(false);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const response = await fetch("/api/setup/status", { cache: "no-store" });
      if (response.status === 401) return window.location.replace("/login");
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error);

      const next: SetupStatus = body.data;
      saveOfflineDeviceSession(next.userId, next.email);
      cacheSetup(next.userId, next.completed);
      if (next.completed) return window.location.replace("/app");
      setStatus(next);
    } catch (error) {
      setLoadError(isNetworkError(error) ? OFFLINE_MESSAGE : SERVER_MESSAGE);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      const code = new URLSearchParams(window.location.search).get("error");
      if (code) {
        setGoogleError(googleErrorMessage(code));
        window.history.replaceState({}, "", "/setup");
      }
      void load();
    });
    window.addEventListener("online", load);
    return () => window.removeEventListener("online", load);
  }, [load]);

  async function finish() {
    if (!status || !method || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/setup/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ installMethod: method }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.success) {
        setSaveError(body.error || SERVER_MESSAGE);
        setSaving(false);
        return;
      }
      cacheSetup(status.userId, true);
      window.location.replace("/app");
    } catch (error) {
      setSaveError(isNetworkError(error) ? OFFLINE_MESSAGE : SERVER_MESSAGE);
      setSaving(false);
    }
  }

  if (!status) {
    return (
      <main className="nocfi-setup">
        {loadError ? (
          <div role="alert">
            <p>{loadError}</p>
            <button type="button" className="nocfi-button primary md" onClick={load}>Try again</button>
          </div>
        ) : (
          <p role="status">Preparing your setup…</p>
        )}
      </main>
    );
  }

  const connected = status.google.connected;
  const done = Number(connected) + Number(connected && Boolean(method));

  return (
    <main className="nocfi-setup">
      <header>
        <p className="nocfi-setup-brand">NOC<span>FI</span></p>
        <h1>Two steps and you’re ready</h1>
        <p>{done} of 2 complete</p>
        <progress max={2} value={done} aria-label="Setup progress" />
      </header>

      <section aria-labelledby="step-google" className={connected ? "done" : "current"}>
        <h2 id="step-google">
          <span className="nocfi-step-mark" aria-hidden="true">{connected ? <Check size={16} /> : 1}</span>
          Connect your Google account
        </h2>
        <p>
          Google Sheets is NOCFI’s cloud backup and synchronisation service. Your records are saved in a
          spreadsheet in your own Google Drive.
        </p>

        {connected ? (
          <p className="nocfi-ok" role="status">
            <Check size={18} aria-hidden="true" /> Connected as {status.google.email ?? "your Google account"}
          </p>
        ) : (
          <>
            {googleError && <p className="nocfi-notice" role="alert">{googleError}</p>}
            {status.google.hasSpreadsheet && (
              <p>
                Reconnect with <strong>{status.google.email}</strong> to reuse your existing spreadsheet. Lost
                that account or spreadsheet? Contact <a href={`mailto:${ADMIN_EMAIL}`}>{ADMIN_EMAIL}</a>.
              </p>
            )}
            <a
              className="nocfi-button primary lg"
              href="/api/google/connect?returnTo=setup"
              aria-disabled={connecting}
              onClick={(event) => {
                if (connecting) return event.preventDefault();
                if (!navigator.onLine) {
                  event.preventDefault();
                  setGoogleError(OFFLINE_MESSAGE);
                  return;
                }
                setConnecting(true);
              }}
            >
              {connecting ? "Opening Google…" : "Connect Google Account"}
            </a>
          </>
        )}
      </section>

      <section aria-labelledby="step-install" className={connected ? (method ? "done" : "current") : "locked"}>
        <h2 id="step-install">
          <span className="nocfi-step-mark" aria-hidden="true">{connected && method ? <Check size={16} /> : 2}</span>
          Install NOCFI
        </h2>
        {connected ? <InstallNocfi onInstalled={setMethod} /> : <p>Connect Google first to unlock this step.</p>}
      </section>

      {saveError && <p className="nocfi-notice" role="alert">{saveError}</p>}
      <button type="button" className="nocfi-button primary lg nocfi-setup-finish"
        disabled={!connected || !method || saving} onClick={finish}>
        {saving ? "Saving…" : "Finish setup"}
      </button>
      <button type="button" className="nocfi-setup-signout" onClick={() => void logoutDevice()}>Sign out</button>
    </main>
  );
}
