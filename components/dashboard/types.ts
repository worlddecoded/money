export type FinanceSummary = {
  balance: number;
  income: number;
  expenses: number;
  savings: number;
  currency: string;
};

export type DashboardTransaction = {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  type: "income" | "expense";
};

export type SpendingCategory = {
  id: string;
  name: string;
  amount: number;
  percentage: number;
};