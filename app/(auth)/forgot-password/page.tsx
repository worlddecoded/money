
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    if (resetError) {
      setError(resetError.message);
    } else {
      setMessage(
        "If an account exists for this email, a password reset link will be sent."
      );
    }

    setLoading(false);
  }

  return (
    <main className="nocfi-auth-page">
      <section className="nocfi-auth-card">
        <Link href="/" className="nocfi-auth-brand">
          NOC<span>FI</span>
        </Link>

        <div className="nocfi-auth-heading">
          <span className="nocfi-auth-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p>
            Enter the email address associated with your NOCFI account.
            We’ll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="nocfi-auth-form">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            autoCapitalize="none"
            spellCheck={false}
            required
          />

          {error && <p className="nocfi-auth-error">{error}</p>}
          {message && <p className="nocfi-auth-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>

        <Link href="/login" className="nocfi-auth-back">
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
