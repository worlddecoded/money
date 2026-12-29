
import Link from "next/link";


export default function TermsPage() {
  return (
    <main className="nocfi-marketing">
      <header className="nocfi-marketing-nav">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </header>

      <article className="nocfi-terms">
        <span className="nocfi-marketing-label">LEGAL</span>
        <h1>Terms of Service</h1>
        <p className="nocfi-terms-updated">Effective date: [Insert date]</p>

        <p>
          These Terms of Service govern your access to and use of NOCFI,
          a personal finance tracking application operated under the
          Noctarha brand. By creating an account or using NOCFI, you agree
          to these terms.
        </p>

        <section>
          <h2>1. About NOCFI</h2>
          <p>
            NOCFI provides tools for recording, organising and reviewing
            personal financial information. Features may include transaction
            tracking, accounts, categories, budgets, goals, reports and
            optional Google Sheets backup.
          </p>
          <p>
            NOCFI is not a bank, financial institution, wallet or payment
            service. It does not hold, receive, transfer or manage funds
            on your behalf.
          </p>
        </section>

        <section>
          <h2>2. Your account</h2>
          <p>
            You are responsible for providing accurate account information
            and protecting your sign-in credentials. You are responsible
            for activity carried out through your account.
          </p>
          <p>
            You must notify us if you believe your account has been accessed
            without your permission.
          </p>
        </section>

        <section>
          <h2>3. Your financial records</h2>
          <p>
            You are responsible for the accuracy and completeness of the
            financial information you enter into NOCFI. NOCFI helps organise
            information but does not independently verify your transactions
            or account balances.
          </p>
          <p>
            Financial records are stored locally on your device. If you
            enable Google Sheets backup, records may also be synchronised
            with a spreadsheet in your connected Google account.
          </p>
        </section>

        <section>
          <h2>4. Google integration</h2>
          <p>
            Connecting Google is optional. If you enable this integration,
            you authorise NOCFI to access the Google resources required to
            provide the backup and synchronisation features you request.
          </p>
          <p>
            Your use of Google services is also subject to Google’s own
            terms and privacy policies. You can disconnect your Google
            account through the available NOCFI settings.
          </p>
        </section>

        <section>
          <h2>5. Offline access and synchronisation</h2>
          <p>
            NOCFI is designed to support local use when an internet
            connection is unavailable. Changes made offline may remain
            on your device until synchronisation is possible.
          </p>
          <p>
            You are responsible for maintaining access to your device and
            any Google backup you choose to use. We cannot guarantee that
            every synchronisation will complete without errors or delays.
          </p>
        </section>

        <section>
          <h2>6. Subscription and payments</h2>
          <p>
            NOCFI currently offers a monthly subscription priced at
            ₦750 per month. Payment is due by the end of each subscription
            month.
          </p>
          <p>
            Payments are processed through the payment provider presented
            during checkout. NOCFI does not store or hold your payment
            funds. Access to paid features may be restricted when a
            subscription expires or remains unpaid.
          </p>
          <p>
            Any applicable renewal, cancellation and refund conditions
            will be presented during subscription or payment.
          </p>
        </section>

        <section>
          <h2>7. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use NOCFI for unlawful activities.</li>
            <li>Attempt to gain unauthorised access to accounts or systems.</li>
            <li>Interfere with the operation or security of the application.</li>
            <li>Copy, misuse or exploit the service in unauthorised ways.</li>
          </ul>
        </section>

        <section>
          <h2>8. Financial information disclaimer</h2>
          <p>
            NOCFI provides record-keeping and organisational tools. It does
            not provide banking, investment, tax, accounting or professional
            financial advice. You are responsible for decisions made using
            information displayed by the application.
          </p>
        </section>

        <section>
          <h2>9. Availability and changes</h2>
          <p>
            We may update, improve, suspend or discontinue features where
            reasonably necessary. We will make reasonable efforts to
            communicate significant changes that affect the service.
          </p>
          <p>
            We do not guarantee uninterrupted availability or error-free
            operation.
          </p>
        </section>

        <section>
          <h2>10. Limitation of liability</h2>
          <p>
            To the extent permitted by applicable law, Noctarha will not
            be liable for indirect or consequential losses arising from
            your use of NOCFI, including losses resulting from inaccurate
            records, device failure, failed backups or interrupted
            synchronisation.
          </p>
          <p>
            Nothing in these terms excludes liability that cannot legally
            be excluded under applicable law.
          </p>
        </section>

        <section>
          <h2>11. Privacy</h2>
          <p>
            Your use of NOCFI is also subject to our Privacy Policy.
            That policy should explain what information is collected,
            how it is used, how it is protected and how you can exercise
            your privacy rights.
          </p>
        </section>

        <section>
          <h2>12. Changes to these terms</h2>
          <p>
            We may revise these terms as NOCFI develops. Updated terms
            will be published on this page with a revised effective date.
            Continued use after changes take effect means you accept
            the updated terms, to the extent permitted by law.
          </p>
        </section>

        <section>
          <h2>13. Contact</h2>
          <p>
            For questions about these terms, contact the NOCFI support
            team through the official support contact published by
            Noctarha.
          </p>
        </section>

        <Link href="/" className="nocfi-terms-back">
          Back to NOCFI
        </Link>
      </article>

      <footer className="nocfi-marketing-footer">
        <Link href="/" className="nocfi-marketing-logo">
          NOC<span>FI</span>
        </Link>
        <p>Track it. Understand it.</p>
        <div>
          <Link href="/">Home</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <small>© {new Date().getFullYear()} Noctarha. All rights reserved.</small>
      </footer>
    </main>
  );
}
