"use client";

import { useState, type FormEvent } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import type { TransactionFormValues } from "./types";

type Option = {
  label: string;
  value: string;
  type?: "income" | "expense";
};

type Props = {
  categories: Option[];
  accounts: Option[];
  initialValues?: Partial<TransactionFormValues>;
  submitting?: boolean;
  onSubmit: (values: TransactionFormValues) => void | Promise<void>;
};

export default function TransactionForm({
  categories,
  accounts,
  initialValues,
  submitting = false,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<TransactionFormValues>({
    title: initialValues?.title ?? "",
    amount: initialValues?.amount ?? 0,
    type: initialValues?.type ?? "expense",
    category_id: initialValues?.category_id ?? "",
    account_id: initialValues?.account_id ?? "",
    date: initialValues?.date ?? new Date().toISOString().slice(0, 10),
    note: initialValues?.note ?? "",
  });

  const [error, setError] = useState("");

  const filteredCategories = categories.filter(
    (category) => !category.type || category.type === values.type
  );

  function update<K extends keyof TransactionFormValues>(
    key: K,
    value: TransactionFormValues[K]
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!Number.isFinite(values.amount) || values.amount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (!values.category_id || !values.account_id) {
      setError("Choose a category and an account.");
      return;
    }

    try {
      const selectedCategory = filteredCategories.find(
        (category) => category.value === values.category_id
      );

      await onSubmit({
        ...values,
        title: selectedCategory?.label ?? values.type,
        amount: Number(values.amount),
      });
    } catch {
      setError("Could not save the transaction. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="nocfi-transaction-form">
      <Input
        label="Amount (₦)"
        type="number"
        min="0.01"
        max="999999999999"
        step="0.01"
        placeholder="0.00"
        value={values.amount || ""}
        onChange={(event) => update("amount", Number(event.target.value))}
        required
      />

      <Select
        label="Category"
        value={values.category_id}
        onChange={(event) => update("category_id", event.target.value)}
        options={[
          { label: "Choose category", value: "" },
          ...filteredCategories,
        ]}
        required
      />

      <Select
        label="Account"
        value={values.account_id}
        onChange={(event) => update("account_id", event.target.value)}
        options={[
          { label: "Choose account", value: "" },
          ...accounts,
        ]}
        required
      />

      <Input
        label="Date"
        type="date"
        min="1900-01-01"
        max="2100-12-31"
        value={values.date}
        onChange={(event) => update("date", event.target.value)}
        required
      />

      <div className="nocfi-field">
        <label htmlFor="transaction-note">Note (optional)</label>
        <textarea
          id="transaction-note"
          className="nocfi-input"
          rows={3}
          maxLength={500}
          value={values.note}
          onChange={(event) => update("note", event.target.value)}
          placeholder="Add additional details..."
        />
      </div>

      {error && (
        <p className="nocfi-error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" loading={submitting} className="w-full">
        Save transaction
      </Button>
    </form>
  );
}