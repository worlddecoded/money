import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";

// Only show messages the app itself sends, so a crafted link cannot inject text.
const MESSAGES = ["Check your email to confirm your account"];

type Props = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <section className="nocfi-auth-card">
      <div className="nocfi-auth-heading">
        <span className="nocfi-auth-eyebrow">WELCOME BACK</span>
        <h1>Sign in to NOCFI</h1>
        <p>Continue managing your money with clarity.</p>
      </div>

      {params.error && (
        <p className="nocfi-auth-error" role="alert">
          Unable to sign in. Please try again.
        </p>
      )}

      {params.message && MESSAGES.includes(params.message) && (
        <p className="nocfi-auth-success" role="status">
          {params.message}
        </p>
      )}

      <LoginForm />

      <p className="nocfi-auth-switch">
        Don't have an account?{" "}
        <Link href="/signup">Create one</Link>
      </p>
    </section>
  );
}