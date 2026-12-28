
import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="nocfi-auth-page">
      <Link href="/" className="nocfi-auth-logo">
        <span>NOC</span>
        <span>FI</span>
      </Link>

      <div className="nocfi-auth-container">
        {children}
      </div>

      <footer className="nocfi-auth-footer">
        Track it. Understand it. · Powered by Noctarha
      </footer>
    </main>
  );
}
