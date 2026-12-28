export type ReportTransaction = {
  id: string;
  amount: number;
  type: "income" | "expense";
  date: string;
  category_name: string;
};

export type MonthlyReport = {
  month: string;
  income: number;
  expenses: number;
};

export type CategoryReport = {
  category: string;
  amount: number;
  percentage: number;
};