import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import { formatCurrency } from "./formatCurrency";

type Props = {
  title: string;
  amount: number;
  currency?: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
};

export default function StatCard({
  title,
  amount,
  currency = "NGN",
  change,
  trend = "neutral",
}: Props) {
  return (
    <div className="nocfi-stat-card">
      <div className="nocfi-stat-top">
        <span>{title}</span>
        <Wallet size={19} />
      </div>

      <strong>{formatCurrency(amount, currency)}</strong>

      {change && (
        <span className={`nocfi-stat-change ${trend}`}>
          {trend === "up" && <ArrowUpRight size={14} />}
          {trend === "down" && <ArrowDownRight size={14} />}
          {change}
        </span>
      )}
    </div>
  );
}