import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { Check } from "lucide-react";

type Props = {
  amount?: number;
  currency?: string;
  status?: "active" | "inactive";
};

const features = [
  "Personal financial dashboard",
  "Income and expense tracking",
  "Budget management",
  "Savings goals",
  "Financial reports",
  "Offline transaction recording",
  "Google Sheets backup and sync",
];

export default function SubscriptionPlan({
  amount = 750,
  currency = "NGN",
  status = "inactive",
}: Props) {
  const formattedAmount = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

  return (
    <Card title="NOCFI monthly plan">
      <div className="nocfi-plan">
        <div className="nocfi-plan-price">
          <strong>{formattedAmount}</strong>
          <span>/ month</span>
        </div>

        <Badge variant={status === "active" ? "success" : "neutral"}>
          {status === "active" ? "Subscribed" : "Subscription required"}
        </Badge>

        <p className="nocfi-plan-description">
          Access to NOCFI's personal finance management features.
        </p>

        <div className="nocfi-plan-features">
          {features.map((feature) => (
            <div key={feature}>
              <Check size={17} />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <p className="nocfi-plan-note">
          Payment is due by the end of each month.
        </p>
      </div>
    </Card>
  );
}