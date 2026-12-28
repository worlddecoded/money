export type TransactionType = "income" | "expense";

export type TransactionRecord = {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category_id: string;
  category_name: string;
  account_id: string;
  account_name: string;
  date: string;
  note?: string;
  created_at?: string;
};

export type TransactionFormValues = {
  title: string;
  amount: number;
  type: TransactionType;
  category_id: string;
  account_id: string;
  date: string;
  note: string;
};