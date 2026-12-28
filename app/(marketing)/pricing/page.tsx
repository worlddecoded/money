
import Link from "next/link";


export default function PricingPage() {
  return (
    <main className="nocfi-marketing">
      <header className="nocfi-marketing-nav">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="nocfi-pricing-hero">
        <span className="nocfi-marketing-label">SIMPLE PRICING</span>
        <h1>One plan. Clear finances.</h1>
        <p>
          Get the tools you need to organise and understand your personal
          finances.
        </p>
      </section>

      <section className="nocfi-pricing-card">
        <span className="nocfi-pricing-plan">NOCFI MONTHLY</span>

        <div className="nocfi-pricing-amount">
          <span>₦</span>750
          <small>/ month</small>
        </div>

        <p className="nocfi-pricing-description">
          Everything you need to stay on top of your finances.
        </p>

        <div className="nocfi-pricing-divider" />

        <ul>
          <li>Income and expense tracking</li>
          <li>Multiple tracking accounts</li>
          <li>Custom transaction categories</li>
          <li>Budget management</li>
          <li>Financial goals</li>
          <li>Reports and spending insights</li>
          <li>Offline access to locally stored records</li>
          <li>Google Sheets backup and synchronisation</li>
        </ul>

        <Link href="/signup" className="nocfi-marketing-primary">
          Get started
        </Link>

        <small className="nocfi-pricing-note">
          Subscription: ₦750 per month. Payment is due by the end of each
          subscription month.
        </small>
      </section>

      <section className="nocfi-pricing-disclaimer">
        <h2>What your subscription covers</h2>
        <p>
          NOCFI is a personal finance tracking application. Your subscription
          pays for access to NOCFI features. NOCFI is not a bank, wallet or
          payment account and does not receive or hold your money.
        </p>
      </section>

      <footer className="nocfi-marketing-footer">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>
        <p>Track it. Understand it.</p>
        <div>
          <Link href="/">Home</Link>
          <Link href="/terms">Terms of service</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <small>© {new Date().getFullYear()} Noctarha. All rights reserved.</small>
      </footer>
    </main>
  );
}
