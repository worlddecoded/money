"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Download, Share, SquarePlus } from "lucide-react";
import { getPlatform, isIosSafari, isStandalone, type Platform } from "@/lib/pwa/install";

export type InstallMethod = "standalone" | "prompt-installed" | "self-confirmed";

type Device = { platform: Platform; standalone: boolean; safari: boolean; canPrompt: boolean; installed: boolean };

export default function InstallNocfi({ onInstalled }: { onInstalled?: (method: InstallMethod) => void }) {
  const [device, setDevice] = useState<Device | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const read = () =>
      setDevice({
        platform: getPlatform(),
        standalone: isStandalone(),
        safari: isIosSafari(),
        canPrompt: Boolean(window.__nocfiInstallPrompt),
        installed: Boolean(window.__nocfiInstalled),
      });

    queueMicrotask(read);
    window.addEventListener("nocfi:installable", read);
    window.addEventListener("nocfi:installed", read);
    return () => {
      window.removeEventListener("nocfi:installable", read);
      window.removeEventListener("nocfi:installed", read);
    };
  }, []);

  const method: InstallMethod | null = !device
    ? null
    : device.standalone ? "standalone" : device.installed ? "prompt-installed" : confirmed ? "self-confirmed" : null;

  useEffect(() => {
    if (method) onInstalled?.(method);
  }, [method, onInstalled]);

  async function install() {
    const prompt = window.__nocfiInstallPrompt;
    if (!prompt || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      // A prompt can only be used once.
      window.__nocfiInstallPrompt = null;
      if (outcome === "accepted") window.__nocfiInstalled = true;
      else setMessage("Installation was cancelled. You can use your browser’s menu to install NOCFI.");
      window.dispatchEvent(new Event("nocfi:installed"));
    } catch {
      setMessage("The install window couldn’t open. Use your browser’s menu instead.");
    } finally {
      setBusy(false);
    }
  }

  if (!device) return <p role="status">Checking your device…</p>;

  if (method) {
    return (
      <p className="nocfi-ok" role="status">
        <CheckCircle2 size={20} aria-hidden="true" />
        {method === "standalone"
          ? "NOCFI is running as an installed app."
          : method === "prompt-installed"
            ? "NOCFI was installed. Look for its icon on your device."
            : "Thanks. You’ve confirmed NOCFI is installed."}
      </p>
    );
  }

  const ios = device.platform === "ios";

  return (
    <div className="nocfi-install">
      {ios ? (
        <>
          {!device.safari && (
            <p className="nocfi-notice">
              This browser can’t complete the setup. Copy this page’s address and open it in Safari.
            </p>
          )}
          <ol>
            <li>Open NOCFI in Safari.</li>
            <li>Tap <strong>Share</strong> <Share size={16} aria-hidden="true" />.</li>
            <li>Select <strong>Add to Home Screen</strong> <SquarePlus size={16} aria-hidden="true" />.</li>
            <li>Tap <strong>Add</strong>.</li>
            <li>Open NOCFI from the Home Screen.</li>
          </ol>
          <p>
            On iPhone and iPad, installing through Safari gives you the full app experience and offline
            access. The Home Screen app may ask you to sign in once more.
          </p>
        </>
      ) : device.canPrompt ? (
        <>
          <p>Add NOCFI to your {device.platform === "android" ? "home screen" : "computer"} so it opens like any other app, even offline.</p>
          <button type="button" className="nocfi-button primary lg" onClick={install} disabled={busy}>
            <Download size={18} aria-hidden="true" />
            {busy ? "Waiting for your browser…" : "Install NOCFI"}
          </button>
        </>
      ) : (
        <>
          <p>Your browser hasn’t offered automatic installation. You can install it yourself:</p>
          {device.platform === "android" ? (
            <ol>
              <li>Open NOCFI in Chrome.</li>
              <li>Tap the <strong>⋮</strong> menu.</li>
              <li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            </ol>
          ) : (
            <ul>
              <li><strong>Chrome or Edge:</strong> use the install icon in the address bar, or the menu’s install option.</li>
              <li><strong>Safari on Mac:</strong> choose File, then Add to Dock.</li>
              <li><strong>Firefox:</strong> installation may not be available. Use Chrome or Edge to install.</li>
            </ul>
          )}
        </>
      )}

      {message && <p className="nocfi-notice" role="status">{message}</p>}

      {onInstalled && !device.canPrompt && (!ios || device.safari) && (
        <div className="nocfi-confirm-install">
          <p>Your browser can’t tell this page whether NOCFI is installed, so please confirm.</p>
          <button type="button" className="nocfi-button outline md" onClick={() => setConfirmed(true)}>
            {device.platform === "desktop"
              ? "I’ve installed it, or my browser can’t"
              : "I’ve added NOCFI to my Home Screen"}
          </button>
        </div>
      )}
    </div>
  );
}
