import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import type { SpendingCategory } from "./types";
import { formatCurrency } from "./formatCurrency";

type Props = {
  categories: SpendingCategory[];
  currency?: string;
};

export default function SpendingBreakdown({
  categories,
  currency = "NGN",
}: Props) {
  if (!categories.length) {
    return (
      <Card title="Spending breakdown">
        <EmptyState
          title="Nothing to analyse yet"
          description="Add expenses to see your spending categories."
        />
      </Card>
    );
  }

  return (
    <Card
      title="Spending breakdown"
      description="Where your money goes this month."
    >
      <div className="nocfi-spending-list">
        {categories.map((category) => (
          <div key={category.id} className="nocfi-spending-item">
            <div className="nocfi-spending-details">
              <strong>{category.name}</strong>
              <span>{formatCurrency(category.amount, currency)}</span>
            </div>

            <div className="nocfi-spending-track">
              <div
                className="nocfi-spending-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, category.percentage))}%`,
                }}
              />
            </div>

            <small>{category.percentage.toFixed(1)}%</small>
          </div>
        ))}
      </div>
    </Card>
  );
}