import PageHeader from "../layout/PageHeader";
import SubscriptionPlan from "./SubscriptionPlan";
import SubscriptionOverview from "./SubscriptionOverview";
import PaymentHistory from "./PaymentHistory";
import SubscribeButton from "./SubscribeButton";
import type { Subscription, PaymentRecord } from "./types";

type Props = {
  subscription: Subscription | null;
  payments: PaymentRecord[];
};

export default function SubscriptionContent({
  subscription,
  payments,
}: Props) {
  const isActive = subscription?.status === "active";

  return (
    <div className="nocfi-subscription-page">
      <PageHeader
        title="Subscription"
        description="Manage your NOCFI membership and payments."
      />

      <div className="nocfi-subscription-grid">
        <SubscriptionPlan
          status={isActive ? "active" : "inactive"}
        />

        <div className="nocfi-subscription-side">
          <SubscriptionOverview subscription={subscription} />

          {!isActive && <SubscribeButton />}
        </div>
      </div>

      <div className="nocfi-subscription-history">
        <PaymentHistory payments={payments} />
      </div>
    </div>
  );
}