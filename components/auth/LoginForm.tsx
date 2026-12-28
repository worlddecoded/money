"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveOfflineDeviceSession } from "@/lib/offline/device-session";
import {
  saveOfflineCredential,
  verifyOfflineCredential,
} from "@/lib/offline/offline-credentials";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function offlineLogin() {
    const credential = await verifyOfflineCredential(email, password);

    if (!credential) {
      setError(
        "Offline sign-in failed. This device has no saved offline credentials for this email, or the password is incorrect. Connect to the internet and sign in first."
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

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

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
          // Invalid credentials should not be bypassed by offline login.
          setError(
            authError.message || "Unable to sign in."
          );
          return;
        }

        if (!data.user) {
          setError("Unable to verify your account.");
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
      } catch (networkError) {
        console.warn("Online sign-in unavailable:", networkError);

        // Network failure: attempt local verification.
        await offlineLogin();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="nocfi-auth-form">
      <div className="nocfi-field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
          autoCapitalize="none"
          spellCheck={false}
          required
        />
      </div>

      <div className="nocfi-field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          maxLength={128}
          required
        />
      </div>

      {error && (
        <p className="nocfi-auth-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="nocfi-auth-submit"
        disabled={loading}
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}