import Card from "../ui/Card";
import SubscriptionStatus from "./SubscriptionStatus";
import type { Subscription } from "./types";

type Props = {
  subscription: Subscription | null;
};

function formatDate(date?: string | null) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SubscriptionOverview({ subscription }: Props) {
  if (!subscription) {
    return (
      <Card title="Subscription status">
        <p>You do not have an active subscription record.</p>
      </Card>
    );
  }

  return (
    <Card title="Subscription status">
      <div className="nocfi-subscription-overview">
        <div className="nocfi-subscription-status-row">
          <span>Current status</span>
          <SubscriptionStatus status={subscription.status} />
        </div>

        <div className="nocfi-subscription-detail">
          <span>Monthly price</span>
          <strong>
            {new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: subscription.currency,
              maximumFractionDigits: 0,
            }).format(subscription.amount)}
          </strong>
        </div>

        <div className="nocfi-subscription-detail">
          <span>Billing period starts</span>
          <strong>{formatDate(subscription.current_period_start)}</strong>
        </div>

        <div className="nocfi-subscription-detail">
          <span>Billing period ends</span>
          <strong>{formatDate(subscription.current_period_end)}</strong>
        </div>

        <div className="nocfi-subscription-detail">
          <span>Next payment date</span>
          <strong>{formatDate(subscription.next_payment_date)}</strong>
        </div>
      </div>
    </Card>
  );
}