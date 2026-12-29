
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SubscriptionContent from "@/components/subscription/SubscriptionContent";
import type {
  Subscription,
  PaymentRecord,
} from "@/components/subscription/types";

export const dynamic = "force-dynamic";

const GRACE_PERIOD_DAYS = 5;

function currentStatus(status: string, periodEnd: string | null, graceEnd: string | null): Subscription["status"] {
  if (status === "cancelled") return "cancelled";

  if (!periodEnd) {
    return status === "active" ? "active" : status === "expired" ? "expired" : "inactive";
  }

  const now = new Date();
  const due = new Date(periodEnd);
  const end = graceEnd ? new Date(graceEnd) : new Date(due.getTime() + GRACE_PERIOD_DAYS * 86_400_000);

  if (now < due) return "active";
  return now < end ? "past_due" : "expired";
}

export default async function SubscriptionPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const [
    { data: subscriptionData, error: subscriptionError },
    { data: paymentData, error: paymentError },
  ] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),

    supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (subscriptionError || paymentError) {
    console.error("Subscription query failed:", subscriptionError ?? paymentError);

    return (
      <div className="nocfi-page">
        <h2>Unable to load your subscription</h2>
        <p>Please try again in a moment.</p>
      </div>
    );
  }

  const row = subscriptionData;
  const periodEnd: string | null = row?.billing_end ?? row?.current_period_end ?? null;

  const subscription: Subscription | null = row
    ? {
        id: row.id,
        status: currentStatus(row.status, periodEnd, row.grace_period_end ?? null),
        amount: Number(row.amount),
        currency: row.currency,
        current_period_start: row.billing_start ?? row.current_period_start ?? null,
        current_period_end: periodEnd,
        next_payment_date: row.next_payment_due ?? periodEnd,
      }
    : null;

  const payments: PaymentRecord[] = (paymentData ?? []).map((payment) => ({
    id: payment.id,
    reference: payment.reference ?? payment.transaction_reference,
    amount: Number(payment.amount),
    currency: payment.currency,
    status: payment.status as PaymentRecord["status"],
    created_at: payment.paid_at ?? payment.created_at,
  }));

  return (
    <SubscriptionContent
      subscription={subscription}
      payments={payments}
    />
  );
}
