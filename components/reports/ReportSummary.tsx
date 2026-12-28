import Card from "../ui/Card";
import { formatCurrency } from "../dashboard/formatCurrency";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";

type Props = {
  income: number;
  expenses: number;
  net: number;
  currency?: string;
};

export default function ReportSummary({
  income,
  expenses,
  net,
  currency = "NGN",
}: Props) {
  const items = [
    {
      title: "Total income",
      amount: income,
      icon: TrendingUp,
      className: "income",
    },
    {
      title: "Total expenses",
      amount: expenses,
      icon: TrendingDown,
      className: "expense",
    },
    {
      title: "Net cash flow",
      amount: net,
      icon: Wallet,
      className: net >= 0 ? "income" : "expense",
    },
  ];

  return (
    <div className="nocfi-report-summary">
      {items.map(({ title, amount, icon: Icon, className }) => (
        <Card key={title} className="nocfi-report-stat">
          <div className="nocfi-report-stat-heading">
            <span>{title}</span>
            <Icon size={19} />
          </div>

          <strong className={className}>
            {formatCurrency(amount, currency)}
          </strong>
        </Card>
      ))}
    </div>
  );
}