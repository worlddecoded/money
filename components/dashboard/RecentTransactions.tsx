import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import Badge from "../ui/Badge";
import type { DashboardTransaction } from "./types";
import { formatCurrency } from "./formatCurrency";

type Props = {
  transactions: DashboardTransaction[];
  currency?: string;
};

export default function RecentTransactions({
  transactions,
  currency = "NGN",
}: Props) {
  if (!transactions.length) {
    return (
      <EmptyState
        title="No transactions yet"
        description="Your recent financial activity will appear here."
      />
    );
  }

  return (
    <div className="nocfi-recent-transactions">
      {transactions.map((transaction) => {
        const income = transaction.type === "income";

        return (
          <div className="nocfi-transaction-row" key={transaction.id}>
            <div className={`nocfi-transaction-icon ${income ? "income" : "expense"}`}>
              {income ? <ArrowDownLeft size={19} /> : <ArrowUpRight size={19} />}
            </div>

            <div className="nocfi-transaction-info">
              <strong>{transaction.title}</strong>
              <span>
                {transaction.category} · {transaction.date}
              </span>
            </div>

            <div className="nocfi-transaction-amount">
              <strong className={income ? "amount-income" : "amount-expense"}>
                {income ? "+" : "-"}
                {formatCurrency(Math.abs(transaction.amount), currency)}
              </strong>

              <Badge variant={income ? "success" : "neutral"}>
                {transaction.type}
              </Badge>
            </div>
          </div>
        );
      })}

      <Link href="/app/transactions" className="nocfi-view-all">
        View all transactions →
      </Link>
    </div>
  );
}