"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveOfflineDeviceSession } from "@/lib/offline/device-session";
import {
  saveOfflineCredential,
  verifyOfflineCredential,
} from "@/lib/offline/offline-credentials";
import PasswordInput from "@/components/forms/PasswordInput";
import TextField from "@/components/forms/TextField";
import { OFFLINE_MESSAGE, authErrorMessage, emailError, isNetworkError } from "@/lib/errors";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });

  async function offlineLogin() {
    const credential = await verifyOfflineCredential(email, password);

    if (!credential) {
      setError(
        `${OFFLINE_MESSAGE} To sign in offline, use an email and password that have already signed in on this device.`
      );
      return;
    }

    saveOfflineDeviceSession(
      credential.userId,
      credential.email
    );

    router.replace("/app");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (loading) return;

    const next = {
      email: emailError(email),
      password: password ? "" : "Please enter your password.",
    };
    setFieldErrors(next);
    if (next.email || next.password) return;
    setLoading(true);

    try {
      if (!navigator.onLine) {
        await offlineLogin();
        return;
      }

      try {
        const supabase = createClient();

        const { data, error: authError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (authError) {
          if (isNetworkError(authError)) {
            await offlineLogin();
            return;
          }
          // Wrong credentials must never fall through to offline sign-in.
          setError(authErrorMessage(authError, "We couldn’t sign you in. Please try again."));
          return;
        }

        if (!data.user) {
          setError("We couldn’t verify your account. Please try again.");
          return;
        }

        saveOfflineDeviceSession(
          data.user.id,
          data.user.email ?? null
        );

        // Failure to save the offline verifier must not undo online login.
        try {
          await saveOfflineCredential(
            data.user.id,
            data.user.email ?? email.trim(),
            password
          );
        } catch (credentialError) {
          console.error(
            "Could not save offline sign-in credentials:",
            credentialError
          );
        }

        router.replace("/app");
        router.refresh();
      } catch (unexpected) {
        if (!isNetworkError(unexpected)) throw unexpected;
        await offlineLogin();
      }
    } catch (err) {
      console.error("Sign-in failed:", err);
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="nocfi-auth-form" noValidate>
      <TextField id="email" type="email" label="Email address" placeholder="you@example.com"
        autoComplete="email" maxLength={254} autoCapitalize="none" spellCheck={false}
        value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} />
      <PasswordInput id="password" label="Password" placeholder="Enter your password"
        autoComplete="current-password" maxLength={128} value={password}
        onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} />

      {error && (
        <p className="nocfi-auth-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="nocfi-auth-submit" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="nocfi-auth-switch">
        <Link href="/forgot-password">Forgot your password?</Link>
      </p>
    </form>
  );
}
