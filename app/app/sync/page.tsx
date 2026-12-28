
"use client";

import PageHeader from "@/components/layout/PageHeader";
import Image from "next/image";
import GoogleSyncPanel from "@/components/layout/GoogleSyncPanel";
import { useDeviceSession } from "@/hooks/useDeviceSession";
import "./google-sync.css";

export default function SyncPage() {
  const { ready } = useDeviceSession();

  if (!ready) {
    return (
      <main className="nocfi-sync-page">
        <div className="nocfi-sync-loading">
          <span className="nocfi-sync-spinner" />
          <p>Loading sync settings</p>
        </div>
      </main>
    );
  }

  return (
    <main className="nocfi-sync-page">
      <PageHeader
        title="Cloud backup"
        description="Manage your Google Sheets connection and financial data synchronization."
      />

      <section className="nocfi-sync-hero">
        <div className="nocfi-sync-hero-copy">
          <span className="nocfi-sync-eyebrow">DATA MANAGEMENT</span>
          <h2>Your finances, backed up.</h2>
          <p>
            Connect your Google account to keep a private spreadsheet backup
            of your NOCFI financial records.
          </p>
        </div>

        <div className="nocfi-sync-hero-accent" />
      </section>

      <section className="nocfi-sync-connection">
        <div className="nocfi-sync-section-heading">
          <div>
            <span className="nocfi-sync-eyebrow">INTEGRATION</span>
            <h2>Google Sheets</h2>
            <p>Connect and manage your cloud backup.</p>
          </div>
          <span className="nocfi-sync-provider-mark">
            <Image
                        src="/icons/gs.png"
                        alt="NOCFI finance dashboard"
                        width={70}
                        height={50}
                        priority
                      /></span>
        </div>

        <GoogleSyncPanel />
      </section>

      <section className="nocfi-sync-information">
        <div className="nocfi-sync-section-heading">
          <div>
            <span className="nocfi-sync-eyebrow">HOW IT WORKS</span>
            <h2>Your data, your control.</h2>
            <p>Understand how NOCFI handles your financial records.</p>
          </div>
        </div>

        <div className="nocfi-sync-steps">
          <article className="nocfi-sync-step">
            <span className="nocfi-sync-step-number">01</span>
            <div>
              <h3>Stored on your device</h3>
              <p>
                Your transactions are saved locally in your phone. You can
                continue recording and reviewing your finances offline.
              </p>
            </div>
          </article>

          <article className="nocfi-sync-step">
            <span className="nocfi-sync-step-number">02</span>
            <div>
              <h3>Backed up to Google Sheets</h3>
              <p>
                When an internet connection is available, NOCFI synchronizes
                your records with your connected Google spreadsheet.
              </p>
            </div>
          </article>

          <article className="nocfi-sync-step">
            <span className="nocfi-sync-step-number">03</span>
            <div>
              <h3>Account services handled separately</h3>
              <p>
                NOCFI manages authentication, subscriptions and Google
                connection metadata. Your financial transaction records
                remain outside NOCFI.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="nocfi-sync-privacy">
        <div className="nocfi-sync-privacy-line" />
        <div>
          <h3>Important information</h3>
          <p>
            NOCFI is a financial tracking application, not a bank or wallet.
            It does not hold, transfer or manage your money. Your Google
            spreadsheet is your cloud backup.
          </p>
        </div>
      </section>

      <footer className="nocfi-sync-footer">
        <span>NOCFI</span>
        <span>Track it. Understand it.</span>
      </footer>
    </main>
  );
}
