"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { signupAction, type SignupState } from "@/app/(auth)/actions";
import PasswordInput from "@/components/forms/PasswordInput";
import TextField from "@/components/forms/TextField";
import { saveOfflineDeviceSession } from "@/lib/offline/device-session";
import { saveOfflineCredential } from "@/lib/offline/offline-credentials";
import { OFFLINE_MESSAGE, emailError, newPasswordError } from "@/lib/errors";

export default function SignupForm() {
  const [state, action, pending] = useActionState<SignupState, FormData>(signupAction, {});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [clientErrors, setClientErrors] = useState<NonNullable<SignupState["errors"]> | null>(null);
  const [offline, setOffline] = useState("");

  useEffect(() => {
    const account = state.account;
    if (!account) return;

    async function continueToSetup() {
      saveOfflineDeviceSession(account!.id, account!.email);
      try {
        await saveOfflineCredential(account!.id, account!.email, password);
      } catch (error) {
        console.warn("Could not save offline sign-in:", error);
      }
      window.location.replace("/setup");
    }

    void continueToSetup();
  }, [state.account, password]);

  // Client errors (from this attempt) take priority over the server's last reply.
  const errors = clientErrors ?? state.errors ?? {};

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || state.account) return;
    setOffline("");

    const next: NonNullable<SignupState["errors"]> = {};
    if (!name.trim()) next.name = "Please enter your full name.";
    if (emailError(email)) next.email = emailError(email);
    if (newPasswordError(password)) next.password = newPasswordError(password);
    if (!confirmPassword) next.confirmPassword = "Please enter your password again.";
    else if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";
    if (!accepted) next.acceptTerms = "Accept the Terms of Service to continue.";

    if (Object.keys(next).length) return setClientErrors(next);
    if (!navigator.onLine) return setOffline(OFFLINE_MESSAGE);

    setClientErrors(null);
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={submit} className="nocfi-auth-form" noValidate>
      <TextField id="name" name="name" label="Full name" placeholder="Your full name" autoComplete="name"
        maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <TextField id="email" name="email" type="email" label="Email address" placeholder="you@example.com"
        autoComplete="email" maxLength={254} autoCapitalize="none" spellCheck={false}
        value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      <PasswordInput id="password" name="password" label="Password" hint="Use 8 to 72 characters."
        autoComplete="new-password" maxLength={72} value={password}
        onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <PasswordInput id="confirmPassword" name="confirmPassword" label="Confirm password"
        autoComplete="new-password" maxLength={72} value={confirmPassword}
        onChange={(e) => setConfirm(e.target.value)} error={errors.confirmPassword} />

      <div className="nocfi-terms-agreement">
        <input id="acceptTerms" name="acceptTerms" type="checkbox" value="yes" checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)} />
        <label htmlFor="acceptTerms">
          I agree to NOCFI&apos;s <Link href="/terms" target="_blank">Terms of Service</Link>.
          <span> You can also review our <Link href="/privacy" target="_blank">privacy policies</Link>.</span>
        </label>
      </div>
      {errors.acceptTerms && <small className="nocfi-field-error" role="alert">{errors.acceptTerms}</small>}

      {(offline || state.message) && !clientErrors && (
        <p className="nocfi-auth-error" role="alert">{offline || state.message}</p>
      )}

      <button type="submit" className="nocfi-auth-submit" disabled={pending || Boolean(state.account)}>
        {pending || state.account ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
