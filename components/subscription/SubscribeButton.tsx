"use client";

import { useState } from "react";
import Button from "../ui/Button";
import { OFFLINE_MESSAGE, isNetworkError } from "@/lib/errors";

type Props = {
  disabled?: boolean;
};

export default function SubscribeButton({ disabled = false }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  async function startPayment() {
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        setError("Please sign in again to subscribe.");
        setLoading(false);
        return;
      }

      if (!response.ok || !result.data?.checkout_url) {
        setError("We couldn’t start your payment. Please try again.");
        setLoading(false);
        return;
      }

      window.location.assign(result.data.checkout_url);
    } catch (err) {
      setError(isNetworkError(err) ? OFFLINE_MESSAGE : "We couldn’t start your payment. Please try again.");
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

      {error && <p className="nocfi-error" role="alert">{error}</p>}
    </div>
  );
}