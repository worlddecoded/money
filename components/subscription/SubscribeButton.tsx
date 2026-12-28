"use client";

import { useState } from "react";
import Button from "../ui/Button";

type Props = {
  disabled?: boolean;
};

export default function SubscribeButton({ disabled = false }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  async function startPayment() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start payment.");
      }

      if (!result.data?.checkout_url) {
        throw new Error("Payment checkout URL was not returned.");
      }

      window.location.assign(result.data.checkout_url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment initialization failed."
      );
      setLoading(false);
    }
  }

  return (
    <div className="nocfi-subscribe-action">
      <Button
        type="button"
        onClick={startPayment}
        loading={loading}
        disabled={disabled}
        className="w-full"
      >
        {loading ? "Preparing payment..." : "Subscribe for ₦750"}
      </Button>

      {error && <p className="nocfi-error">{error}</p>}
    </div>
  );
}