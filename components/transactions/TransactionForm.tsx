"use client";

import { useRef, useState, type FormEvent } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import type { TransactionFormValues } from "./types";
import { today } from "@/lib/errors";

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
  type?: "income" | "expense";
  submitLabel?: string;
  onSubmit: (values: TransactionFormValues) => void | Promise<void>;
};

export default function TransactionForm({
  categories,
  accounts,
  initialValues,
  submitting = false,
  type: typeProp,
  submitLabel = "Save transaction",
  onSubmit,
}: Props) {
  const [values, setValues] = useState<TransactionFormValues>({
    title: initialValues?.title ?? "",
    amount: initialValues?.amount ?? 0,
    type: initialValues?.type ?? "expense",
    category_id: initialValues?.category_id ?? "",
    account_id: initialValues?.account_id ?? "",
    date: initialValues?.date ?? today(),
    note: initialValues?.note ?? "",
  });

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ amount: "", category: "", account: "", date: "" });
  const busy = useRef(false);

  // The parent's Expense/Income switch changes the type without clearing what was typed.
  const type = typeProp ?? values.type;
  const filteredCategories = categories.filter((category) => !category.type || category.type === type);
  const categoryId = filteredCategories.some((c) => c.value === values.category_id) ? values.category_id : "";

  function update<K extends keyof TransactionFormValues>(key: K, value: TransactionFormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setError("");

    const next = {
      amount: !values.amount ? "This field is required." : values.amount < 0 || !Number.isFinite(values.amount) ? "Enter an amount greater than zero." : values.amount > 999999999999 ? "That amount is too large." : "",
      category: categoryId ? "" : "Choose a category.",
      account: accounts.some((a) => a.value === values.account_id) ? "" : "Choose an account.",
      date: values.date ? "" : "Please choose a date.",
    };
    setFieldErrors(next);
    if (next.amount || next.category || next.account || next.date) return;

    busy.current = true;
    try {
      await onSubmit({
        ...values,
        type,
        category_id: categoryId,
        title: filteredCategories.find((c) => c.value === categoryId)?.label ?? type,
        amount: Number(values.amount),
      });
    } catch (caught) {
      console.error("Saving transaction failed:", caught);
      setError("We couldn’t save the transaction. Please try again.");
    } finally {
      busy.current = false;
    }
  }

  return (
    <form onSubmit={handleSubmit} className="nocfi-transaction-form" noValidate>
      <Input
        label="Amount (₦)"
        name="amount"
        error={fieldErrors.amount}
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
        name="category"
        error={fieldErrors.category}
        value={categoryId}
        onChange={(event) => update("category_id", event.target.value)}
        options={[
          { label: "Choose category", value: "" },
          ...filteredCategories,
        ]}
        required
      />

      <Select
        label="Account"
        name="account"
        error={fieldErrors.account}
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
        name="date"
        error={fieldErrors.date}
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
        {submitLabel}
      </Button>
    </form>
  );
}