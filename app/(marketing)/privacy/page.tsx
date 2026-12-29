
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how Noctarha handles personal information when you use NOCFI.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white px-4 py-12 text-black">
      <article className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
        <header className="mb-10 border-b border-gray-200 pb-6">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gray-500">
            NOCTARHA
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Effective date: December 28, 2026
          </p>

          <p className="mt-4 text-sm leading-6 text-gray-600">
            This policy explains how Noctarha handles personal information
            when you use NOCFI, our personal finance tracking application.
          </p>
        </header>

        <div className="space-y-8 text-sm leading-7 text-gray-700">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              1. Who We Are
            </h2>

            <p>
              NOCFI is operated by Noctarha. In this policy, “Noctarha,”
              “we,” “our” and “us” refer to the operator of NOCFI.
              “You” refers to anyone who uses our application or services.
            </p>

            <p className="mt-2">
              For privacy questions, requests or complaints, contact us at:
            </p>

            <p className="mt-2 font-medium text-black">
              worlddecoded90@gmail.com
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              2. Information We Handle
            </h2>

            <p>
              Depending on the features you use, we may handle the following
              categories of information:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Account information:</strong> name, email address,
                authentication identifiers and account-related information.
              </li>
              <li>
                <strong>Financial tracking records:</strong> transactions,
                account names, categories, budgets, savings goals, amounts,
                dates and notes that you enter into NOCFI.
              </li>
              <li>
                <strong>Subscription information:</strong> subscription
                status, plan, billing periods and payment history.
              </li>
              <li>
                <strong>Payment information:</strong> payment references,
                amounts, currencies, transaction identifiers and payment
                statuses.
              </li>
              <li>
                <strong>Google connection information:</strong> information
                needed to connect your Google account and maintain your
                Google Sheets backup connection.
              </li>
              <li>
                <strong>Support information:</strong> messages and details
                you choose to provide when contacting us.
              </li>
              <li>
                <strong>Technical information:</strong> information that may
                be generated when your browser or device communicates with
                our website, such as request, device and diagnostic
                information.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              3. How Financial Records Are Stored
            </h2>

            <p>
              NOCFI is designed around local-first storage. Your financial
              tracking records, including transactions, accounts, categories,
              budgets and goals, are stored locally on your device using
              IndexedDB.
            </p>

            <p className="mt-2">
              When an internet connection is available and you have enabled
              Google Sheets backup, NOCFI can synchronise supported financial
              records with a spreadsheet in your connected Google account.
              Changes made offline may be queued locally and synchronised
              when connectivity returns.
            </p>

            <p className="mt-2">
              Supabase is used for account authentication and service
              metadata, including Google connection information,
              subscriptions and payment-related records. NOCFI is not
              designed to store your financial transaction database in
              Supabase.
            </p>

            <p className="mt-2">
              Local records and Google Sheets backups are separate copies.
              Deleting information from one location does not necessarily
              delete the other copy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              4. Google Sheets and Google User Data
            </h2>

            <p>
              If you choose to connect Google Sheets, NOCFI uses Google’s
              authorisation process to obtain permission for the Google
              functionality required by the backup and synchronisation
              feature.
            </p>

            <p className="mt-2">
              Depending on the permissions granted and the functionality
              enabled, this may involve access to your Google account
              identity and the spreadsheet used for your NOCFI backup.
              NOCFI uses this access to establish the connection and
              perform the backup and synchronisation actions you request.
            </p>

            <p className="mt-2">
              Google connection credentials required for ongoing access
              may be stored in protected form on our server. Financial
              records synchronised through this feature are stored in
              your connected Google Spreadsheet.
            </p>

            <p className="mt-2">
              We do not sell Google user data, use it for advertising,
              or make it available to data brokers. We do not use Google
              user data for purposes unrelated to the features disclosed
              in this policy.
            </p>

            <p className="mt-2">
              Access to Google user data is limited to providing the
              user-facing Google connection, backup and synchronisation
              functionality, maintaining security and meeting applicable
              legal obligations. We do not allow human access to Google
              user data except where permitted by applicable Google
              policies, such as when necessary for security or legal
              compliance, or with your specific permission where required.
            </p>

            <p className="mt-2">
              You can disconnect Google through the available application
              controls. Disconnecting stops the connection from being used
              for future synchronisation, but does not automatically delete
              copies already stored in Google Sheets.
            </p>

            <p className="mt-2">
              Your use of Google services is also subject to Google’s
              applicable terms and privacy policies.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              5. Why We Use Information
            </h2>

            <p>We use information where necessary to:</p>

            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Create, authenticate and manage user accounts.</li>
              <li>Provide NOCFI’s finance tracking features.</li>
              <li>Save and synchronise records when you use cloud backup.</li>
              <li>Manage subscriptions and verify payments.</li>
              <li>Maintain security and prevent misuse of the service.</li>
              <li>Respond to questions, complaints and support requests.</li>
              <li>Meet legal, regulatory and record-keeping obligations.</li>
              <li>Maintain and improve the reliability of the application.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              6. Legal Grounds for Processing
            </h2>

            <p>
              Where applicable, we process personal information on one
              or more of the following legal grounds under relevant data
              protection law:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Contract:</strong> where processing is necessary
                to provide the services you request or manage your
                subscription.
              </li>
              <li>
                <strong>Consent:</strong> where you choose to authorise
                a Google connection or enable a feature that requires
                consent.
              </li>
              <li>
                <strong>Legal obligation:</strong> where information must
                be processed or retained to comply with applicable law.
              </li>
              <li>
                <strong>Legitimate interests:</strong> where necessary
                for appropriate purposes such as service security,
                fraud prevention and service reliability, provided
                those interests do not override your rights.
              </li>
            </ul>

            <p className="mt-2">
              Where we rely on consent, you may withdraw it. Withdrawal
              does not affect processing that took place lawfully before
              the withdrawal.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              7. Service Providers and Sharing
            </h2>

            <p>
              We do not sell your personal information. We may share
              information with service providers only as necessary to
              operate, secure and support NOCFI.
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Supabase:</strong> authentication, account
                information and service metadata.
              </li>
              <li>
                <strong>Vercel:</strong> website hosting and delivery
                infrastructure.
              </li>
              <li>
                <strong>Google:</strong> Google authorisation and the
                Google Sheets functionality you choose to connect.
              </li>
              <li>
                <strong>Flutterwave:</strong> subscription payment
                processing and payment verification.
              </li>
            </ul>

            <p className="mt-2">
              These providers may process information under their own
              applicable terms and privacy policies. We may also disclose
              information where required by law or where necessary to
              protect users, the service or our legal rights.
            </p>

            <p className="mt-2">
              We do not use analytics services or advertising trackers
              as part of the current NOCFI configuration.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              8. International Processing
            </h2>

            <p>
              Some of the service providers supporting NOCFI may process
              information on infrastructure located outside Nigeria.
              This means information may be transferred to or accessed
              from other countries when necessary to provide the service.
            </p>

            <p className="mt-2">
              Where an international transfer of personal information
              takes place, we will apply the safeguards and requirements
              required by applicable data protection law.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              9. Payments and Subscriptions
            </h2>

            <p>
              NOCFI uses Flutterwave for subscription payments. Payment
              details required to process a payment are handled by
              Flutterwave under its applicable terms and privacy policy.
            </p>

            <p className="mt-2">
              We may retain payment references, transaction identifiers,
              payment amounts, currencies, payment statuses and dates
              to manage subscriptions, verify transactions, provide
              support and maintain required records.
            </p>

            <p className="mt-2">
              NOCFI does not operate as a bank, wallet or financial
              institution. We do not hold customer funds or provide
              deposit, withdrawal or money transfer services.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              10. Data Retention
            </h2>

            <p>
              We retain personal information only for as long as
              reasonably necessary for the purposes described in
              this policy, including providing the service, maintaining
              account security, managing subscriptions, resolving
              disputes and meeting legal obligations.
            </p>

            <p className="mt-2">
              Account, subscription and payment records may need to be
              retained after an account is closed where required for
              legal, accounting, security or dispute-resolution purposes.
            </p>

            <p className="mt-2">
              Financial records stored locally remain under your
              control on your device. Google Sheets backups remain
              subject to the storage and deletion controls of your
              Google account and spreadsheet.
            </p>

            <p className="mt-2">
              We will take reasonable steps to delete or anonymise
              personal information when it is no longer required,
              subject to applicable retention obligations.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              11. Data Security
            </h2>

            <p>
              We use reasonable technical and organisational measures
              intended to protect information handled by NOCFI against
              unauthorised access, loss, alteration or disclosure.
            </p>

            <p className="mt-2">
              No internet service, electronic storage method or
              transmission system can be guaranteed to be completely
              secure. You should protect your device, account
              credentials and connected Google account.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              12. Your Privacy Rights
            </h2>

            <p>
              Subject to applicable law, you may have the right to:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Request access to your personal information.</li>
              <li>Request correction of inaccurate information.</li>
              <li>Request deletion of personal information where applicable.</li>
              <li>Request restriction of certain processing.</li>
              <li>Object to processing in circumstances provided by law.</li>
              <li>Withdraw consent where processing relies on consent.</li>
              <li>
                Request a copy of information in a portable format
                where the right applies.
              </li>
              <li>
                Lodge a complaint with the relevant data protection
                authority.
              </li>
            </ul>

            <p className="mt-2">
              To exercise your rights, email{" "}
              <a
                href="mailto:worlddecoded90@gmail.com"
                className="font-medium text-black underline"
              >
                worlddecoded90@gmail.com
              </a>
              . We may need to verify your identity before acting on
              a request.
            </p>

            <p className="mt-2">
              If you are in Nigeria, you may also lodge a complaint
              with the Nigeria Data Protection Commission (NDPC).
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              13. Children’s Privacy
            </h2>

            <p>
              NOCFI is not designed to knowingly collect personal
              information from children in circumstances where
              applicable law requires parental or guardian
              authorisation. If you believe a child has provided
              personal information unlawfully, contact us so that
              we can review the matter.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              14. Changes to This Policy
            </h2>

            <p>
              We may update this Privacy Policy to reflect changes
              in NOCFI, our data practices or applicable legal
              requirements. The updated version will be published
              on this page with a revised effective date.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-black">
              15. Contact and Privacy Requests
            </h2>

            <p>
              For questions, privacy requests or complaints about
              how NOCFI handles personal information, contact:
            </p>

            <div className="mt-3 rounded-xl border border-gray-200 p-4 text-black">
              <p className="font-semibold">Noctarha</p>
              <a
                href="mailto:worlddecoded90@gmail.com"
                className="mt-1 inline-block underline"
              >
                worlddecoded90@gmail.com
              </a>
            </div>
          </section>
        </div>

        <footer className="mt-10 border-t border-gray-200 pt-6 text-sm text-gray-500">
          <Link href="/" className="font-medium text-black underline">
            Back to NOCFI
          </Link>

          <p className="mt-3">
            © {new Date().getFullYear()} Noctarha. All rights reserved.
          </p>
        </footer>
      </article>
    </main>
  );
}
