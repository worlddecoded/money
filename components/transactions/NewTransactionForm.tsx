"use client";

import { useMemo, useState } from "react";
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

  const filteredCategories = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type]
  );

  async function handleSubmit(values: {
    title?: string;
    amount: number;
    type: "income" | "expense";
    category_id: string;
    account_id: string;
    date: string;
    note: string;
  }) {
    setSubmitting(true);

    try {
      const selectedCategory = categories.find(
        (category) => category.value === values.category_id
      );

      await create({
        title: selectedCategory?.label || type,
        amount: values.amount,
        type,
        category_id: values.category_id,
        account_id: values.account_id,
        transaction_date: values.date,
        note: values.note,
      });

      router.push("/app/transactions");
      router.refresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not save transaction."
      );
    } finally {
      setSubmitting(false);
    }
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
        key={type}
        categories={filteredCategories}
        accounts={accounts}
        initialValues={{ type }}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}