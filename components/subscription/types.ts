
export type SubscriptionStatus =
  | "inactive"
  | "active"
  | "past_due"
  | "expired"
  | "cancelled";

export type Subscription = {
  id: string;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  current_period_start?: string | null;
  current_period_end?: string | null;
  next_payment_date?: string | null;
};

export type PaymentRecord = {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: "successful" | "pending" | "failed";
  created_at: string;
};
