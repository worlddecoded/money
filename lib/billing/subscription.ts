import { supabaseAdmin } from "@/lib/supabase/admin";

export async function getSubscription(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function hasActiveSubscription(userId: string) {
  const subscription = await getSubscription(userId);

  if (!subscription || !subscription.billing_end) {
    return false;
  }

  const now = Date.now();

  const billingEnd = new Date(
    subscription.billing_end
  ).getTime();

  const graceEnd = subscription.grace_period_end
    ? new Date(subscription.grace_period_end).getTime()
    : 0;

  if (subscription.status === "cancelled" ||
      subscription.status === "pending" ||
      subscription.status === "expired") {
    return false;
  }

  return now <= billingEnd ||
    (
      now <= graceEnd &&
      graceEnd > billingEnd
    );
}