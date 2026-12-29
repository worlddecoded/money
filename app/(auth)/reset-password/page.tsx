"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { saveOfflineCredential } from "@/lib/offline/offline-credentials";
import PasswordInput from "@/components/forms/PasswordInput";
import { authErrorMessage, newPasswordError } from "@/lib/errors";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ password: "", confirm: "" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (loading) return;

    const next = {
      password: newPasswordError(password),
      confirm: !confirmPassword
        ? "Please enter your password again."
        : password !== confirmPassword ? "Passwords do not match." : "",
    };
    setFieldErrors(next);
    if (next.password || next.confirm) return;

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
        setError(authErrorMessage(updateError, "We couldn’t update your password. Please try again."));
        return;
      }

      // Keep offline sign-in in step with the new password.
      if (data.user.email) {
        await saveOfflineCredential(data.user.id, data.user.email, password).catch(() => {});
      }

      setDone(true);
    } catch (caught) {
      setError(authErrorMessage(caught, "We couldn’t update your password. Please try again."));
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
        <form onSubmit={handleSubmit} className="nocfi-auth-form" noValidate>
          <PasswordInput id="password" label="New password" hint="Use 8 to 72 characters."
            autoComplete="new-password" maxLength={72} value={password}
            onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} />
          <PasswordInput id="confirmPassword" label="Confirm password" autoComplete="new-password"
            maxLength={72} value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)} error={fieldErrors.confirm} />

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
