"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import DisconnectGoogleButton from "@/components/layout/DisconnectGoogleButton";
import LogoutButton from "@/components/auth/LogoutButton";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import ThemeToggle from "@/components/theme/ThemeToggle";
import InstallNocfi from "@/components/pwa/InstallNocfi";
import { useDeviceSession } from "@/hooks/useDeviceSession";
import { saveFullName, type NameState } from "./actions";

type Account = {
  email: string | null;
  createdAt: string;
  fullName: string;
  currency: string;
  googleConnected: boolean;
  googleEmail: string | null;
};

export default function SettingsPage() {
  const { userId, email } = useDeviceSession();
  const [account, setAccount] = useState<Account | null>(null);
  const [stale, setStale] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [nameState, saveName, saving] = useActionState<NameState, FormData>(saveFullName, {});

  const load = useCallback(async () => {
    if (!userId) return;
    const key = `nocfi_account:${userId}`;
    try {
      const response = await fetch("/api/account", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error();
      setAccount(body.data);
      setStale(false);
      localStorage.setItem(key, JSON.stringify(body.data));
    } catch {
      // Offline: show the details last seen on this device.
      setStale(true);
      try {
        const saved = localStorage.getItem(key);
        if (saved) setAccount(JSON.parse(saved));
      } catch {
        // Nothing saved yet.
      }
    }
  }, [userId]);

  useEffect(() => {
    queueMicrotask(load);
  }, [load]);

  const googleConnected = account?.googleConnected === true;
  const fullName = account?.fullName || nameState.saved || "";
  const accountCreated = account?.createdAt
    ? new Date(account.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })
    : "Not available";

  return (
    <div className="nocfi-page nocfi-settings-page">
      <PageHeader
        title="Settings"
        description="Manage your NOCFI account, backups and preferences."
      />

      {stale && (
        <p className="nocfi-settings-message error" role="status">
          Account details couldn’t be refreshed. Your records and appearance settings still work.
        </p>
      )}
      {nameState.saved && <p className="nocfi-settings-message success" role="status">Your full name has been saved.</p>}

      {/* Google integration */}
      <Card title="Cloud backup">
        <div className="nocfi-settings-integration">
          <div className="nocfi-settings-integration-icon google-icon">
            <Image
              src="/icons/gs.png"
              alt="Google Sheets"
              width={60}
              height={50}
              priority
              style={{ width: "60px", height: "auto" }}
            />
          </div>

          <div className="nocfi-settings-integration-info">
            <strong>Google Sheets</strong>
            <span>
              {googleConnected
                ? `Connected as ${
                    account?.googleEmail || "your Google account"
                  }.`
                : "Connect Google to back up and sync your finance records."}
            </span>
            <small>
              {googleConnected
                ? "Your personal backup spreadsheet is linked."
                : "Your records remain available on this device while offline."}
            </small>
          </div>

          <span
            className={`nocfi-badge ${
              googleConnected ? "success" : "warning"
            }`}
          >
            {googleConnected ? "Connected" : "Not connected"}
          </span>
        </div>

        <div className="nocfi-settings-actions">
          {googleConnected ? (
            <DisconnectGoogleButton onDone={load} />
          ) : (
            <a href="/api/google/connect" className="nocfi-button primary md">
              Connect Google
            </a>
          )}

          <Link href="/app/sync" className="nocfi-button outline md">
            Sync settings
          </Link>
        </div>

        <p className="nocfi-settings-note">
          Google Sheets is used for cloud backup. NOCFI does not store your
          financial records in Supabase or hold your money.
        </p>
      </Card>

      {/* Tracking accounts */}
      <Card title="Tracking accounts">
        <div className="nocfi-settings-feature">
          <div>
            <strong>Manage your money sources</strong>
            <p>
              Track existing bank accounts, mobile money accounts and cash
              balances in one place.
            </p>
          </div>

          <Link href="/app/accounts" className="nocfi-settings-link">
            Manage accounts
          </Link>
        </div>

        <div className="nocfi-settings-account-examples">
          <span>Examples</span>
          <div>
            <span>GTBank</span>
            <span>OPay</span>
            <span>Cash</span>
            <span>Other banks</span>
          </div>
        </div>

        <Link
          href="/app/accounts"
          className="nocfi-button primary md nocfi-settings-full-button"
        >
          + Add tracking account
        </Link>
      </Card>

      {/* Profile */}
      <Card title="Profile">
        <div className="nocfi-settings-list">
          <div>
            <span className="nocfi-muted">Full name</span>
            {fullName ? (
              <strong>{fullName}</strong>
            ) : account ? (
              <form action={saveName} className="nocfi-settings-name-form">
                <label htmlFor="full_name">Enter your full name</label>
                <input id="full_name" name="full_name" type="text" placeholder="Your full name"
                  minLength={2} maxLength={100} autoComplete="name" required
                  value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
                {nameState.error && <small className="nocfi-field-error" role="alert">{nameState.error}</small>}
                <button type="submit" className="nocfi-button primary md" disabled={saving}>
                  {saving ? "Saving…" : "Save full name"}
                </button>
                <small>
                  You can enter your name once. It cannot be changed from Settings after it has been saved.
                </small>
              </form>
            ) : (
              <strong>Not available</strong>
            )}
          </div>

          <div>
            <span className="nocfi-muted">Email address</span>
            <strong>{account?.email || email || "Not available"}</strong>
          </div>

          <div>
            <span className="nocfi-muted">Account created</span>
            <strong>{accountCreated}</strong>
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card title="Preferences">
        <div className="nocfi-settings-list">
          <div>
            <span className="nocfi-muted">Default currency</span>
            <strong>{account?.currency || "NGN"}</strong>
          </div>
        </div>
      </Card>

      <Card title="Appearance" description="System follows your device setting.">
        <ThemeToggle />
      </Card>

      <Card title="Install NOCFI">
        <InstallNocfi />
      </Card>

      {/* Other app management */}
      <Card title="Manage your finances">
        <div className="nocfi-settings-menu">
          <Link href="/app/categories" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">◈</span>
            <span>
              <strong>Categories</strong>
              <small>Manage income and expense categories</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>

          <Link href="/app/sync" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">↻</span>
            <span>
              <strong>Sync and backup</strong>
              <small>Review your synchronization status</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>

          <Link href="/app/subscription" className="nocfi-settings-menu-item">
            <span className="nocfi-settings-menu-icon">◇</span>
            <span>
              <strong>Subscription</strong>
              <small>Manage your NOCFI plan and payments</small>
            </span>
            <span className="nocfi-settings-chevron">›</span>
          </Link>
        </div>
      </Card>

      {/* Security */}
      <Card title="Security">
        <div className="nocfi-settings-security">
          <div>
            <strong>Account authentication</strong>
            <p>
              Your account sign-in is handled by Supabase Authentication.
            </p>
          </div>

          <div>
            <strong>Sign out</strong>
            <p>End your current online session on this device.</p>
            <LogoutButton />
          </div>
        </div>
      </Card>

      <p className="nocfi-settings-footer">
        NOCFI · Track it. Understand it.
      </p>
    </div>
  );
}
