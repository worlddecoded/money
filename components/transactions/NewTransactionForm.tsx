"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TransactionForm from "./TransactionForm";
import { useOfflineTransactions } from "@/hooks/useOfflineTransactions";

type CategoryOption = {
  label: string;
  value: string;
  type: "income" | "expense";
};

type AccountOption = {
  label: string;
  value: string;
};

type Props = {
  userId: string;
  categories: CategoryOption[];
  accounts: AccountOption[];
};

export default function NewTransactionForm({
  userId,
  categories,
  accounts,
}: Props) {
  const router = useRouter();
  const { create } = useOfflineTransactions(userId);

  const [submitting, setSubmitting] = useState(false);
  const [type, setType] = useState<"income" | "expense">("expense");

  async function handleSubmit(values: {
    title: string;
    amount: number;
    type: "income" | "expense";
    category_id: string;
    account_id: string;
    date: string;
    note: string;
  }) {
    setSubmitting(true);
    try {
      await create({
        title: values.title,
        amount: values.amount,
        type: values.type,
        category_id: values.category_id,
        account_id: values.account_id,
        transaction_date: values.date,
        note: values.note,
      });
    } catch (error) {
      setSubmitting(false);
      throw error;
    }
    // Stays "submitting" while navigating, so a second tap cannot save twice.
    router.push("/app/transactions?saved=1");
  }

  return (
    <div className="nocfi-transaction-create">
      <div className="nocfi-transaction-toggle" role="group" aria-label="Transaction type">
        <button
          type="button"
          aria-pressed={type === "expense"}
          className={type === "expense" ? "active expense" : ""}
          onClick={() => setType("expense")}
        >
          Expense
        </button>

        <button
          type="button"
          aria-pressed={type === "income"}
          className={type === "income" ? "active income" : ""}
          onClick={() => setType("income")}
        >
          Income
        </button>
      </div>

      <TransactionForm
        categories={categories}
        accounts={accounts}
        type={type}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}