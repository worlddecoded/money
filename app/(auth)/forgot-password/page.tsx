
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import TextField from "@/components/forms/TextField";
import { authErrorMessage, emailError } from "@/lib/errors";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setMessage("");
    setError("");

    const invalid = emailError(email);
    setFieldError(invalid);
    if (invalid) return;

    setLoading(true);
    try {
      const { error: resetError } = await createClient().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) setError(authErrorMessage(resetError, "We couldn’t send the link. Please try again."));
      else setMessage("If an account exists for this email, a password reset link will be sent.");
    } catch (caught) {
      setError(authErrorMessage(caught, "We couldn’t send the link. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="nocfi-auth-card">
        <div className="nocfi-auth-heading">
          <span className="nocfi-auth-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p>
            Enter the email address associated with your NOCFI account.
            We’ll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="nocfi-auth-form" noValidate>
          <TextField id="email" type="email" label="Email address" placeholder="you@example.com"
            autoComplete="email" maxLength={254} autoCapitalize="none" spellCheck={false}
            value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError} />

          {error && <p className="nocfi-auth-error">{error}</p>}
          {message && <p className="nocfi-auth-success">{message}</p>}

          <button type="submit" className="nocfi-auth-submit" disabled={loading}>
            {loading ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>

        <Link href="/login" className="nocfi-auth-back">
          Back to sign in
        </Link>
    </section>
  );
}
