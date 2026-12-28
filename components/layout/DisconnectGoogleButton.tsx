"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DisconnectGoogleButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function disconnect() {
    if (!confirm("Disconnect Google Sheets? Your local transactions will remain on this device.")) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/google/disconnect", { method: "POST" });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setError("Unable to disconnect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="nocfi-button outline danger md" disabled={busy} onClick={disconnect}>
        {busy ? "Disconnecting..." : "Disconnect Google"}
      </button>
      {error && <p className="nocfi-error" role="alert">{error}</p>}
    </>
  );
}
