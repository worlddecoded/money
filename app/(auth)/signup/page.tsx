
import Link from "next/link";
import { signupAction } from "../actions";

// Only show messages the app itself sends, so a crafted link cannot inject text.
const ERRORS = [
  "Complete all fields",
  "Enter a valid name and email",
  "Accept the Terms of Service",
  "Password must be 72 characters or fewer",
  "Password must be at least 8 characters",
  "Passwords do not match",
  "Could not create your account",
];

type Props = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function SignupPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <section className="nocfi-auth-card">
      <div className="nocfi-auth-heading">
        <span className="nocfi-auth-eyebrow">GET STARTED</span>
        <h1>Create your account</h1>
        <p>Start building a clearer picture of your finances.</p>
      </div>

      {params.error && ERRORS.includes(params.error) && (
        <p className="nocfi-auth-error" role="alert">
          {params.error}
        </p>
      )}

      <form action={signupAction} className="nocfi-auth-form">
        <div className="nocfi-field">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your full name"
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>

        <div className="nocfi-field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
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
            name="password"
            type="password"
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="nocfi-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Enter your password again"
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="nocfi-terms-agreement">
          <input
            id="acceptTerms"
            name="acceptTerms"
            type="checkbox"
            value="yes"
            required
          />

          <label htmlFor="acceptTerms">
            I agree to NOCFI's{" "}
            <Link href="/terms" target="_blank">
              Terms of Service
            </Link>
            .
            <span>
              You can also review our <Link href="/privacy" target="_blank">privacy policies</Link>.
            </span>
          </label>
        </div>

        <button type="submit" className="nocfi-auth-submit">
          Create account
        </button>
      </form>

      <p className="nocfi-auth-switch">
        Already have an account?{" "}
        <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
