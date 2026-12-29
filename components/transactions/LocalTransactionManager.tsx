"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "@/components/ui/Modal";
import { useOfflineTransactions } from "@/hooks/useOfflineTransactions";
import { useOfflineFinanceData } from "@/hooks/useOfflineFinanceData";
import TransactionManager from "./TransactionManager";
import TransactionForm from "./TransactionForm";
import type { TransactionFormValues, TransactionRecord } from "./types";

export default function LocalTransactionManager({ userId }: { userId: string }) {
  const { transactions, loading, update, remove } = useOfflineTransactions(userId);
  const accounts = useOfflineFinanceData("account", userId);
  const categories = useOfflineFinanceData("category", userId);
  const [editing, setEditing] = useState<TransactionRecord | null>(null);
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      if (!new URLSearchParams(window.location.search).has("saved")) return;
      setStatus({ kind: "success", text: "Transaction saved." });
      window.history.replaceState(window.history.state, "", "/app/transactions");
    });
  }, []);

  const rows = useMemo<TransactionRecord[]>(
    () =>
      transactions.map((t) => ({
        id: t.id,
        title: t.title,
        amount: t.amount,
        type: t.type,
        category_id: t.category_id,
        category_name: t.category_name,
        account_id: t.account_id,
        account_name: t.account_name,
        date: t.transaction_date,
        note: t.note ?? undefined,
      })),
    [transactions]
  );

  const close = useCallback(() => setEditing(null), []);

  async function saveEdit(values: TransactionFormValues) {
    if (!editing) return;
    setSaving(true);
    try {
      await update(editing.id, {
        title: values.title,
        amount: values.amount,
        type: values.type,
        category_id: values.category_id,
        account_id: values.account_id,
        transaction_date: values.date,
        note: values.note,
      });
      setEditing(null);
      setStatus({ kind: "success", text: "Transaction updated." });
    } finally {
      setSaving(false);
    }
  }

  async function destroy(id: string) {
    if (!confirm("Delete this transaction? It will also be marked for removal in your Google backup.")) return;
    try {
      await remove(id);
      setStatus({ kind: "success", text: "Transaction deleted." });
    } catch {
      setStatus({ kind: "error", text: "We couldn’t delete the transaction. Please try again." });
    }
  }

  if (loading) return <p role="status">Loading locally stored transactions…</p>;

  return (
    <>
      {status && (
        <p className={status.kind === "error" ? "nocfi-field-error" : "nocfi-ok"} role={status.kind === "error" ? "alert" : "status"}>
          {status.text}
        </p>
      )}
      <TransactionManager transactions={rows} onEdit={setEditing} onDelete={destroy} />
      <Modal open={Boolean(editing)} onClose={close} title="Edit transaction">
        {editing && (
          <TransactionForm
            key={editing.id}
            categories={categories.items.map((c) => ({ label: c.name, value: c.id, type: (c as { type: "income" | "expense" }).type }))}
            accounts={accounts.items.map((a) => ({ label: a.name, value: a.id }))}
            initialValues={{
              amount: editing.amount,
              type: editing.type,
              category_id: editing.category_id,
              account_id: editing.account_id,
              date: editing.date,
              note: editing.note ?? "",
            }}
            submitting={saving}
            submitLabel="Save changes"
            onSubmit={saveEdit}
          />
        )}
      </Modal>
    </>
  );
}
