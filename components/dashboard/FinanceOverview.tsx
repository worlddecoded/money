import StatCard from "./StatCard";
import type { FinanceSummary } from "./types";

type Props = {
  summary: FinanceSummary;
};

export default function FinanceOverview({ summary }: Props) {
  return (
    <section className="nocfi-dashboard-stats">
      <StatCard
        title="Total balance"
        amount={summary.balance}
        currency={summary.currency}
      />

      <StatCard
        title="Income this month"
        amount={summary.income}
        currency={summary.currency}
        trend="up"
      />

      <StatCard
        title="Expenses this month"
        amount={summary.expenses}
        currency={summary.currency}
        trend="down"
      />

      <StatCard
        title="Savings"
        amount={summary.savings}
        currency={summary.currency}
      />
    </section>
  );
}