import PageHeader from "../layout/PageHeader";
import Card from "../ui/Card";
import FinanceOverview from "./FinanceOverview";
import RecentTransactions from "./RecentTransactions";
import SpendingBreakdown from "./SpendingBreakdown";
import QuickActions from "./QuickActions";
import type {
  FinanceSummary,
  DashboardTransaction,
  SpendingCategory,
} from "./types";

type Props = {
  userName?: string;
  summary: FinanceSummary;
  transactions: DashboardTransaction[];
  categories: SpendingCategory[];
};

export default function DashboardContent({
  userName,
  summary,
  transactions,
  categories,
}: Props) {
  return (
    <div className="nocfi-dashboard">
      <PageHeader
        title={`Good day${userName ? `, ${userName}` : ""}`}
        description="Here's what's happening with your money."
      />

      <FinanceOverview summary={summary} />

      <div className="nocfi-dashboard-section">
        <Card title="Quick actions">
          <QuickActions />
        </Card>
      </div>

      <div className="nocfi-dashboard-grid">
        <Card title="Recent transactions">
          <RecentTransactions
            transactions={transactions}
            currency={summary.currency}
          />
        </Card>

        <SpendingBreakdown
          categories={categories}
          currency={summary.currency}
        />
      </div>
    </div>
  );
}