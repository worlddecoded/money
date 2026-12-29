import Image from "next/image";
import Link from "next/link";
import Faq from "@/components/marketing/Faq";

export default function HomePage() {
  return (
    <main className="nocfi-landing">
      <header className="nocfi-header">
        <Link href="/" className="nocfi-logo">
          <Image
              src="/icons/icon-512.png"
              alt="NOCFI finance dashboard"
              width={50}
              height={50}
              border-radius={100}
              priority
              style={{ width: "60px", height: "auto", borderRadius:"10px"}}
            />
          <span>
            NOC<span>FI</span>
          </span>
        </Link>

        <nav className="nocfi-header-nav">
          <Link href="/login">Log in</Link>
          <Link href="/signup" className="nocfi-nav-button">
            Get started
          </Link>
        </nav>
      </header>

      <section className="nocfi-hero">
        <div className="nocfi-hero-content">
          <span className="nocfi-eyebrow">
            PERSONAL FINANCE, MADE CLEAR
          </span>

          <h1>
            Take control of
            <br />
            your <span>money.</span>
          </h1>

          <p className="nocfi-hero-description">
            Track your income, understand your spending, and build
            better financial habits with NOCFI.
          </p>

          <div className="nocfi-hero-actions">
            <Link href="/signup" className="nocfi-primary-button">
              Start tracking
              <span aria-hidden="true"> →</span>
            </Link>

            <Link href="/login" className="nocfi-secondary-button">
              I already have an account
            </Link>
          </div>

          <p className="nocfi-tagline">Track it. Understand it.</p>
        </div>

        <div className="nocfi-preview">
          <div className="nocfi-preview-card">
            <div className="nocfi-preview-top">
              <div>
                <span className="nocfi-preview-label">TOTAL BALANCE</span>
                <h2>₦245,800.00</h2>
              </div>
              <span className="nocfi-preview-icon">₦</span>
            </div>

            <div className="nocfi-preview-divider" />

            <div className="nocfi-preview-stats">
              <div>
                <span>Income</span>
                <strong className="nocfi-income">+ ₦180,000</strong>
              </div>

              <div>
                <span>Expenses</span>
                <strong className="nocfi-expense">- ₦65,000</strong>
              </div>
            </div>

            <div className="nocfi-preview-activity">
              <div className="nocfi-preview-activity-heading">
                <strong>Recent activity</strong>
                <span>Preview</span>
              </div>

              <div className="nocfi-preview-transaction">
                <div className="nocfi-transaction-icon">🛒</div>
                <div>
                  <strong>Groceries</strong>
                  <span>Today</span>
                </div>
                <b>- ₦12,500</b>
              </div>

              <div className="nocfi-preview-transaction">
                <div className="nocfi-transaction-icon">💼</div>
                <div>
                  <strong>Salary</strong>
                  <span>Yesterday</span>
                </div>
                <b className="nocfi-income">+ ₦150,000</b>
              </div>

              <div className="nocfi-preview-transaction">
                <div className="nocfi-transaction-icon">🚕</div>
                <div>
                  <strong>Transport</strong>
                  <span>Yesterday</span>
                </div>
                <b>- ₦4,000</b>
              </div>
            </div>

            <p className="nocfi-preview-disclaimer">
              Illustrative dashboard preview
            </p>
          </div>
        </div>
      </section>

      <section className="nocfi-features">
        <div className="nocfi-section-heading">
          <span className="nocfi-eyebrow">YOUR MONEY. YOUR CLARITY.</span>
          <h2>Everything you need to understand your finances.</h2>
        </div>

        <div className="nocfi-feature-grid">
          <article className="nocfi-feature">
            <span>01</span>
            <h3>Track transactions</h3>
            <p>
              Keep your income and expenses organised in one place.
            </p>
          </article>

          <article className="nocfi-feature">
            <span>02</span>
            <h3>Understand spending</h3>
            <p>
              See where your money goes through clear financial reports.
            </p>
          </article>

          <article className="nocfi-feature">
            <span>03</span>
            <h3>Stay in control</h3>
            <p>
              Manage budgets, accounts, and savings goals with confidence.
            </p>
          </article>
        </div>
      </section>

      <Faq />

      <section className="nocfi-final-cta">
        <h2>Make every naira count.</h2>
        <p>Start building a clearer picture of your money.</p>
        <Link href="/signup" className="nocfi-primary-button">
          Get started with NOCFI →
        </Link>
      </section>

      <footer className="nocfi-footer">
        <Link href="/" className="nocfi-logo">
          NOC<span>FI</span>
        </Link>

        <p>Track it. Understand it.</p>
        <span>Powered by Noctarha</span>

        <nav className="nocfi-footer-links" aria-label="Legal and information">
          <Link href="/pricing">Pricing</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policies</Link>

        </nav>

        <small>
          © {new Date().getFullYear()} NOCFI. All rights reserved.
        </small>
      </footer>
    </main>
  );
}
