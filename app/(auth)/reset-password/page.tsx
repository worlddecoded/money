"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { saveOfflineCredential } from "@/lib/offline/offline-credentials";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);

    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setError("This reset link is invalid or has expired. Request a new one.");
        return;
      }

      const { data, error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      // Keep offline sign-in in step with the new password.
      if (data.user.email) {
        await saveOfflineCredential(data.user.id, data.user.email, password).catch(() => {});
      }

      setDone(true);
    } catch {
      setError("Could not update your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="nocfi-auth-card">
      <div className="nocfi-auth-heading">
        <h1>Set a new password</h1>
      </div>

      {done ? (
        <p className="nocfi-auth-success" role="status">
          Password updated. <Link href="/app">Open NOCFI</Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="nocfi-auth-form">
          <div className="nocfi-field">
            <label htmlFor="password">New password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password" minLength={8} maxLength={72} required />
          </div>

          <div className="nocfi-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password" minLength={8} maxLength={72} required />
          </div>

          {error && <p className="nocfi-auth-error" role="alert">{error}</p>}

          <button type="submit" className="nocfi-auth-submit" disabled={loading}>
            {loading ? "Saving..." : "Save new password"}
          </button>
        </form>
      )}

      <p className="nocfi-auth-switch">
        <Link href="/forgot-password">Request a new link</Link>
      </p>
    </section>
  );
}
