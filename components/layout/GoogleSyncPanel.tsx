"use client";

import { useCallback, useEffect, useState } from "react";
import { useDeviceSession } from "@/hooks/useDeviceSession";
import { getSyncError, synchronizeTransactions } from "@/lib/offline/sync-engine";
import { getSyncStatus } from "@/lib/offline/status";
import { DATA_SYNCED, LOCAL_CHANGE, SYNC_STATE } from "@/lib/offline/events";
import { googleErrorMessage } from "@/lib/google/messages";
import { OFFLINE_MESSAGE, isNetworkError } from "@/lib/errors";

type Connection = { connected: boolean; email: string | null; spreadsheetId: string | null; updatedAt: string | null; lastSyncedAt: string | null };
type Message = { kind: "success" | "error"; text: string };

export default function GoogleSyncPanel() {
  const { userId } = useDeviceSession();
  const [connection, setConnection] = useState<Connection | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"" | "sync" | "disconnect">("");
  const [pending, setPending] = useState(0);
  const [syncError, setSyncError] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/google/status", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error();
      setConnection(body.data);
    } catch {
      setMessage({ kind: "error", text: navigator.onLine ? "We couldn’t check your Google connection. Please try again." : OFFLINE_MESSAGE });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("connected") === "true") setMessage({ kind: "success", text: "Google Sheets connected successfully." });
      const code = params.get("error");
      if (code) setMessage({ kind: "error", text: googleErrorMessage(code) });
      if (params.has("connected") || code) window.history.replaceState({}, "", "/app/sync");
      void loadStatus();
    });
  }, [loadStatus]);

  useEffect(() => {
    if (!userId) return;
    const count = () =>
      void getSyncStatus(userId).then((s) => {
        setPending(s.pending);
        setSyncError(getSyncError(userId));
      });
    const events = [DATA_SYNCED, LOCAL_CHANGE, SYNC_STATE];
    count();
    events.forEach((name) => window.addEventListener(name, count));
    return () => events.forEach((name) => window.removeEventListener(name, count));
  }, [userId]);

  async function syncNow() {
    if (!userId || busy) return;
    setBusy("sync");
    setMessage(null);
    try {
      await synchronizeTransactions(userId);
      setMessage({ kind: "success", text: "Your records are up to date." });
      await loadStatus();
    } catch (error) {
      setMessage({ kind: "error", text: isNetworkError(error) ? OFFLINE_MESSAGE : (error as Error).message });
    } finally {
      setBusy("");
    }
  }

  async function disconnect() {
    if (!confirm("Disconnect Google Sheets? Your local transactions will remain on this device.")) return;
    setBusy("disconnect");
    try {
      const response = await fetch("/api/google/disconnect", { method: "POST" });
      if (!response.ok) throw new Error();
      await loadStatus();
      setMessage({ kind: "success", text: "Google account disconnected. Your records are unchanged." });
    } catch {
      setMessage({ kind: "error", text: "Unable to disconnect. Please try again." });
    } finally {
      setBusy("");
    }
  }

  if (loading) return <div className="nocfi-card">Checking Google Sheets connection…</div>;

  return (
    <section className="nocfi-card" aria-live="polite">
      <h3>Google Sheets backup</h3>
      {message && (
        <p className={message.kind === "error" ? "nocfi-field-error" : "nocfi-ok"} role={message.kind === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}
      {syncError && syncError !== message?.text && <p className="nocfi-notice" role="alert">{syncError}</p>}
      <p>{pending ? `${pending} change${pending === 1 ? "" : "s"} waiting to be backed up.` : "No changes waiting on this device."}</p>

      {connection?.connected ? (
        <>
          <p><strong>✓ Google Sheets connected</strong></p>
          <p>{connection.email}</p>
          {connection.spreadsheetId && (
            <p>
              <a href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(connection.spreadsheetId)}/edit`} target="_blank" rel="noreferrer">
                Open your NOCFI spreadsheet
              </a>
            </p>
          )}
          <p>Last successful backup: {connection.lastSyncedAt ? new Date(connection.lastSyncedAt).toLocaleString() : "No backup yet"}</p>
          <p>Your records are stored on this device first. Backups are sent to this spreadsheet when you are online.</p>
          <div className="nocfi-settings-actions">
            <button type="button" className="nocfi-button primary md" disabled={Boolean(busy)} onClick={syncNow}>
              {busy === "sync" ? "Syncing…" : "Sync now"}
            </button>
            <a className="nocfi-button outline md" href="/api/google/connect">Reconnect Google</a>
            <button type="button" className="nocfi-button outline danger md" disabled={Boolean(busy)} onClick={disconnect}>
              {busy === "disconnect" ? "Disconnecting…" : "Disconnect"}
            </button>
          </div>
        </>
      ) : (
        connection && (
          <>
            <p>Google Sheets is not connected. Connect it to enable cloud backup.</p>
            <a className="nocfi-primary-button" href="/api/google/connect">Connect Google Sheets</a>
          </>
        )
      )}
    </section>
  );
}
