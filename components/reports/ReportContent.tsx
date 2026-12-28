"use client";

import { useMemo, useState } from "react";
import PageHeader from "../layout/PageHeader";
import ReportSummary from "./ReportSummary";
import IncomeExpenseChart from "./IncomeExpenseChart";
import ExpenseCategoryChart from "./ExpenseCategoryChart";
import ReportFilters from "./ReportFilters";
import type { ReportTransaction, MonthlyReport, CategoryReport } from "./types";

type Props = {
  transactions: ReportTransaction[];
  currency?: string;
};

function getStartDate(period: string) {
  const date = new Date();

  switch (period) {
    case "7d":
      date.setDate(date.getDate() - 7);
      break;
    case "30d":
      date.setDate(date.getDate() - 30);
      break;
    case "month":
      date.setDate(1);
      break;
    case "last-month":
      date.setMonth(date.getMonth() - 1, 1);
      break;
    case "3m":
      date.setMonth(date.getMonth() - 3);
      break;
    case "6m":
      date.setMonth(date.getMonth() - 6);
      break;
    case "year":
      date.setMonth(0, 1);
      break;
    default:
      return null;
  }

  return date;
}

export default function ReportContent({
  transactions,
  currency = "NGN",
}: Props) {
  const [period, setPeriod] = useState("month");

  const filtered = useMemo(() => {
    const start = getStartDate(period);

    if (!start) return transactions;

    const startDate = start.toISOString().slice(0, 10);

    const end = new Date();
    const endDate = end.toISOString().slice(0, 10);

    return transactions.filter(
      (transaction) =>
        transaction.date >= startDate && transaction.date <= endDate
    );
  }, [transactions, period]);

  const income = filtered
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expenses = filtered
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const monthlyData = useMemo(() => {
    const months = new Map<string, MonthlyReport>();

    filtered.forEach((transaction) => {
      const date = new Date(`${transaction.date}T12:00:00`);
      const key = date.toLocaleDateString("en", {
        month: "short",
        year: "numeric",
      });

      const existing = months.get(key) ?? {
        month: key,
        income: 0,
        expenses: 0,
      };

      if (transaction.type === "income") {
        existing.income += transaction.amount;
      } else {
        existing.expenses += transaction.amount;
      }

      months.set(key, existing);
    });

    return Array.from(months.values());
  }, [filtered]);

  const categoryData = useMemo(() => {
    const categories = new Map<string, number>();

    filtered
      .filter((transaction) => transaction.type === "expense")
      .forEach((transaction) => {
        categories.set(
          transaction.category_name,
          (categories.get(transaction.category_name) ?? 0) +
            transaction.amount
        );
      });

    const total = Array.from(categories.values()).reduce(
      (sum, amount) => sum + amount,
      0
    );

    return Array.from(categories.entries()).map(
      ([category, amount]): CategoryReport => ({
        category,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      })
    );
  }, [filtered]);

  return (
    <div className="nocfi-reports">
      <PageHeader
        title="Reports"
        description="Understand your financial patterns."
      />

      <ReportFilters period={period} onPeriodChange={setPeriod} />

      <ReportSummary
        income={income}
        expenses={expenses}
        net={income - expenses}
        currency={currency}
      />

      <div className="nocfi-report-charts">
        <IncomeExpenseChart data={monthlyData} />
        <ExpenseCategoryChart data={categoryData} />
      </div>
    </div>
  );
}