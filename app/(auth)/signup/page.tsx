import Link from "next/link";
import SignupForm from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <section className="nocfi-auth-card">
      <div className="nocfi-auth-heading">
        <span className="nocfi-auth-eyebrow">GET STARTED</span>
        <h1>Create your account</h1>
        <p>Start building a clearer picture of your finances.</p>
      </div>

      <SignupForm />

      <p className="nocfi-auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
