"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Props = { status?: string; transactionId?: string };

export default function PaymentResult({ status, transactionId }: Props) {
  const cancelled = status === "cancelled" || !transactionId;
  const [message, setMessage] = useState(
    cancelled ? "Payment was not completed." : "Confirming your payment..."
  );

  useEffect(() => {
    if (cancelled) return;

    async function verify() {
      try {
        // The server checks the payment with Flutterwave. The URL status is not trusted.
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transaction_id: transactionId }),
        });
        const result = await response.json();

        setMessage(
          response.ok && result.success
            ? "Payment confirmed. Your subscription is active."
            : response.status === 401
              ? "Please sign in again to confirm your payment."
              : "Payment could not be confirmed. Refresh to try again."
        );
      } catch {
        setMessage("Payment could not be confirmed. Refresh to try again.");
      }
    }

    void verify();
  }, [cancelled, transactionId]);

  return (
    <main className="nocfi-auth-page">
      <section className="nocfi-auth-card">
        <h1>Subscription payment</h1>
        <p role="status">{message}</p>
        <Link href="/app/subscription">Back to subscription</Link>
      </section>
    </main>
  );
}
