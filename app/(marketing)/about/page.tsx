
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="nocfi-marketing">
      <header className="nocfi-marketing-nav">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>

        <nav>
          <Link href="/pricing">Pricing</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Sign in</Link>
          <Link href="/signup" className="nocfi-nav-cta">
            Get started
          </Link>
        </nav>
      </header>

      <section className="nocfi-marketing-hero">
        <span className="nocfi-marketing-label">
          PERSONAL FINANCE, MADE CLEAR
        </span>

        <h1>
          Know where your money goes.
          <span> Take control of where it goes next.</span>
        </h1>

        <p>
          NOCFI helps you track income, expenses, budgets and financial goals
          in one simple place. Understand your spending and make more informed
          decisions.
        </p>

        <div className="nocfi-marketing-actions">
          <Link href="/signup" className="nocfi-marketing-primary">
            Get started
          </Link>
          <Link href="/pricing" className="nocfi-marketing-secondary">
            View pricing
          </Link>
        </div>

        <small>Track it. Understand it.</small>
      </section>

      <section className="nocfi-marketing-features">
        <div>
          <span>01</span>
          <h2>Track your finances</h2>
          <p>
            Record income and expenses across your existing bank accounts,
            mobile money accounts and cash.
          </p>
        </div>

        <div>
          <span>02</span>
          <h2>Understand your habits</h2>
          <p>
            Organise transactions into categories and review your spending
            with clear financial reports.
          </p>
        </div>

        <div>
          <span>03</span>
          <h2>Stay organised offline</h2>
          <p>
            Keep working with locally stored financial records, even when
            your internet connection is unavailable.
          </p>
        </div>

        <div>
          <span>04</span>
          <h2>Back up your records</h2>
          <p>
            Connect your own Google account to back up and synchronise your
            records with Google Sheets.
          </p>
        </div>
      </section>

      <section className="nocfi-marketing-cta">
        <h2>Make your money easier to understand.</h2>
        <p>Start building a clearer picture of your finances with NOCFI.</p>
        <Link href="/signup" className="nocfi-marketing-primary">
          Create your account
        </Link>
      </section>

      <footer className="nocfi-marketing-footer">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>
        <p>Track it. Understand it.</p>
        <div>
          <Link href="/pricing">Pricing</Link>
          <Link href="/terms">Terms of service</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <small>© {new Date().getFullYear()} Noctarha. All rights reserved.</small>
      </footer>
    </main>
  );
}
