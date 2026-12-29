"use client";

import { useRef, useState, type FormEvent } from "react";
import TextField from "@/components/forms/TextField";
import { useOfflineFinanceData } from "@/hooks/useOfflineFinanceData";

type Kind = "account" | "category" | "budget" | "goal";

type Item = {
  id: string;
  name: string;
  type?: string;
  period?: string;
  opening_balance?: number;
  amount?: number;
  target_amount?: number;
  saved_amount?: number;
};

const TITLES = { account: "Account", category: "Category", budget: "Budget", goal: "Savings goal" };
const PLURALS = { account: "accounts", category: "categories", budget: "budgets", goal: "savings goals" };
const TYPES = { account: ["cash", "bank", "savings", "wallet", "other"], category: ["expense", "income"], budget: ["weekly", "monthly", "yearly"], goal: [] };
const DEFAULT_TYPE = { account: "cash", category: "expense", budget: "monthly", goal: "" };
const MAX = 999999999999;

export default function LocalFinanceManager({ kind, userId, currency = "NGN" }: { kind: Kind; userId: string; currency?: string }) {
  const { items, loading, save, remove } = useOfflineFinanceData(kind, userId);
  const list = items as unknown as Item[];

  const [editing, setEditing] = useState<Item | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState(DEFAULT_TYPE[kind]);
  const [amount, setAmount] = useState("");
  const [saved, setSaved] = useState("");
  const [errors, setErrors] = useState({ name: "", amount: "", saved: "" });
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  const title = TITLES[kind];
  const amountLabel = kind === "account" ? "Opening balance" : kind === "goal" ? "Target amount" : "Budget amount";

  function reset() {
    setEditing(null);
    setName("");
    setType(DEFAULT_TYPE[kind]);
    setAmount("");
    setSaved("");
    setErrors({ name: "", amount: "", saved: "" });
  }

  function edit(item: Item) {
    setEditing(item);
    setName(item.name);
    setType((kind === "budget" ? item.period : item.type) ?? DEFAULT_TYPE[kind]);
    setAmount(String((kind === "account" ? item.opening_balance : kind === "goal" ? item.target_amount : item.amount) ?? ""));
    setSaved(String(item.saved_amount ?? ""));
    setErrors({ name: "", amount: "", saved: "" });
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setStatus(null);

    const clean = name.trim();
    const value = amount === "" ? (kind === "account" ? 0 : NaN) : Number(amount);
    const savedValue = saved === "" ? 0 : Number(saved);
    const next = { name: "", amount: "", saved: "" };

    if (!clean) next.name = "This field is required.";
    else if (kind === "category" && list.some((i) => i.id !== editing?.id && i.type === type && i.name.trim().toLowerCase() === clean.toLowerCase()))
      next.name = `The ${type} category “${clean}” already exists.`;

    if (kind !== "category") {
      if (amount === "" && kind !== "account") next.amount = "This field is required.";
      else if (!Number.isFinite(value) || value < 0 || value > MAX) next.amount = "Enter a valid amount.";
      else if (kind !== "account" && value === 0) next.amount = "Enter an amount greater than zero.";
    }
    if (kind === "goal" && (!Number.isFinite(savedValue) || savedValue < 0 || savedValue > MAX)) next.saved = "Enter a valid amount.";

    setErrors(next);
    if (next.name || next.amount || next.saved) return;

    const fields: Record<string, unknown> =
      kind === "account" ? { type, opening_balance: value, currency }
      : kind === "category" ? { type }
      : kind === "budget" ? { amount: value, period: type }
      : { target_amount: value, saved_amount: savedValue };

    // New records need every column; edits keep whatever they already have.
    const defaults: Record<string, unknown> =
      kind === "category" ? { icon: null, color: null, is_default: false }
      : kind === "budget" ? { start_date: new Date().toISOString().slice(0, 10), end_date: null, category_id: null }
      : kind === "goal" ? { target_date: null }
      : {};

    busy.current = true;
    setSaving(true);
    try {
      await save({ ...(editing ?? defaults), ...fields, name: clean }, editing?.id);
      setStatus({ kind: "success", text: `${title} ${editing ? "updated" : "saved"}.` });
      reset();
    } catch (error) {
      console.error(error);
      setStatus({ kind: "error", text: `We couldn’t save this ${title.toLowerCase()}. Please try again.` });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function destroy(item: Item) {
    if (!confirm(`Delete ${item.name}?`)) return;
    try {
      await remove(item.id);
      if (editing?.id === item.id) reset();
      setStatus({ kind: "success", text: `${title} deleted.` });
    } catch {
      setStatus({ kind: "error", text: `We couldn’t delete this ${title.toLowerCase()}. Please try again.` });
    }
  }

  const money = (n?: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 2 }).format(n || 0);

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="nocfi-card space-y-3" noValidate>
        <h3 className="font-semibold">{editing ? `Edit ${title.toLowerCase()}` : `Add ${title.toLowerCase()}`}</h3>

        <TextField id={`${kind}-name`} label={`${title} name`} value={name} maxLength={80} error={errors.name}
          onChange={(e) => setName(e.target.value)} />

        {TYPES[kind].length > 0 && (
          <div className="nocfi-field">
            <label htmlFor={`${kind}-type`}>{kind === "budget" ? "Period" : "Type"}</label>
            <select id={`${kind}-type`} className="nocfi-input w-full" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES[kind].map((value) => (
                <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)}</option>
              ))}
            </select>
          </div>
        )}

        {kind !== "category" && (
          <TextField id={`${kind}-amount`} label={amountLabel} type="number" inputMode="decimal" min="0" step="0.01"
            placeholder="0.00" value={amount} error={errors.amount} onChange={(e) => setAmount(e.target.value)} />
        )}

        {kind === "goal" && (
          <TextField id="goal-saved" label="Saved so far" type="number" inputMode="decimal" min="0" step="0.01"
            placeholder="0.00" value={saved} error={errors.saved} onChange={(e) => setSaved(e.target.value)} />
        )}

        {status && (
          <p className={status.kind === "error" ? "nocfi-field-error" : "nocfi-ok"} role={status.kind === "error" ? "alert" : "status"}>
            {status.text}
          </p>
        )}

        <button className="nocfi-primary-button w-full" type="submit" disabled={saving}>
          {saving ? "Saving…" : editing ? "Save changes" : `Save ${title.toLowerCase()}`}
        </button>
        {editing && (
          <button type="button" className="nocfi-button outline md w-full" onClick={reset}>Cancel editing</button>
        )}

        <p className="text-xs opacity-70">Saved on this device first. Google Sheets backup runs when online.</p>
      </form>

      <section className="nocfi-card">
        <h3 className="font-semibold mb-3">Your {PLURALS[kind]}</h3>

        {loading ? (
          <p>Loading from this device…</p>
        ) : list.length === 0 ? (
          <p>No {PLURALS[kind]} yet. Add your first one above.</p>
        ) : (
          <div className="space-y-3">
            {list.map((item) => (
              <div key={item.id} className="nocfi-list-row">
                <div>
                  <strong>{item.name}</strong>
                  <p className="text-sm opacity-70">
                    {kind === "account" ? `${item.type} · ${money(item.opening_balance)}`
                      : kind === "category" ? item.type
                      : kind === "budget" ? `${money(item.amount)} · ${item.period}`
                      : `${money(item.saved_amount)} saved of ${money(item.target_amount)}`}
                  </p>
                </div>
                <div className="nocfi-row-actions">
                  <button type="button" onClick={() => edit(item)} aria-label={`Edit ${item.name}`}>Edit</button>
                  <button type="button" className="danger-text" onClick={() => destroy(item)} aria-label={`Delete ${item.name}`}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
