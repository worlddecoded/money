
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SubscriptionContent from "@/components/subscription/SubscriptionContent";
import type {
  Subscription,
  PaymentRecord,
} from "@/components/subscription/types";

export const dynamic = "force-dynamic";

const GRACE_PERIOD_DAYS = 5;

function currentStatus(row: {
  status: Subscription["status"];
  current_period_end: string | null;
}): Subscription["status"] {
  if (row.status === "cancelled") {
    return "cancelled";
  }

  if (!row.current_period_end) {
    return row.status;
  }

  const now = new Date();
  const paymentDue = new Date(row.current_period_end);

  const gracePeriodEnd = new Date(paymentDue);
  gracePeriodEnd.setDate(
    gracePeriodEnd.getDate() + GRACE_PERIOD_DAYS
  );

  if (now < paymentDue) {
    return "active";
  }

  if (now < gracePeriodEnd) {
    return "past_due";
  }

  return "expired";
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
      .select(
        "id, status, amount, currency, current_period_start, current_period_end, next_payment_due"
      )
      .eq("user_id", user.id)
      .maybeSingle(),

    supabase
      .from("payments")
      .select(
        "id, transaction_reference, amount, currency, status, paid_at, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (subscriptionError) {
    console.error("Subscription query failed:", subscriptionError);

    return (
      <div className="nocfi-page">
        <h2>Unable to load subscription</h2>
        <p>{subscriptionError.message}</p>
      </div>
    );
  }

  if (paymentError) {
    console.error("Payment history query failed:", paymentError);

    return (
      <div className="nocfi-page">
        <h2>Unable to load payment history</h2>
        <p>{paymentError.message}</p>
      </div>
    );
  }

  const subscription: Subscription | null = subscriptionData
    ? {
        id: subscriptionData.id,
        status: currentStatus(subscriptionData),
        amount: Number(subscriptionData.amount),
        currency: subscriptionData.currency,
        current_period_start: subscriptionData.current_period_start,
        current_period_end: subscriptionData.current_period_end,
        next_payment_date: subscriptionData.next_payment_due,
      }
    : null;

  const payments: PaymentRecord[] = (paymentData ?? []).map((payment) => ({
    id: payment.id,
    reference: payment.transaction_reference,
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
