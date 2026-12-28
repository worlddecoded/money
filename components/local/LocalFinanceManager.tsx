"use client";

import { useState } from "react";
import { useOfflineFinanceData } from "@/hooks/useOfflineFinanceData";

type Kind = "account" | "category" | "budget" | "goal";

export default function LocalFinanceManager({
  kind,
  userId,
  currency = "NGN",
}: {
  kind: Kind;
  userId: string;
  currency?: string;
}) {
  const { items, loading, create, remove } =
    useOfflineFinanceData<any>(kind, userId);

  const [name, setName] = useState("");
  const [type, setType] = useState(
    kind === "category"
      ? "expense"
      : kind === "account"
        ? "cash"
        : "monthly"
  );
  const [amount, setAmount] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const title = {
    account: "Account",
    category: "Category",
    budget: "Budget",
    goal: "Savings goal",
  }[kind];

  const visibleItems = items.filter((item: any) => !item.deleted_at);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();

    if (!cleanName) {
      setError(`Enter a ${title.toLowerCase()} name.`);
      return;
    }

    if (kind === "category") {
      const duplicate = visibleItems.some(
        (item: any) =>
          item.name.trim().toLowerCase() === cleanName.toLowerCase() &&
          item.type === type
      );

      if (duplicate) {
        setError(
          `The ${type} category "${cleanName}" already exists.`
        );
        return;
      }
    }

    if (
      (kind === "account" || kind === "budget" || kind === "goal") &&
      (!Number.isFinite(Number(amount)) || Number(amount) < 0)
    ) {
      setError("Enter a valid amount.");
      return;
    }

    setSaving(true);

    try {
      const common: Record<string, unknown> = {
        name: cleanName,
      };

      if (kind === "account") {
        Object.assign(common, {
          type,
          opening_balance: Number(amount),
          currency,
        });
      }

      if (kind === "category") {
        Object.assign(common, {
          type,
          icon: null,
          color: null,
          is_default: false,
        });
      }

      if (kind === "budget") {
        Object.assign(common, {
          amount: Number(amount),
          period: type,
          start_date: new Date().toISOString().slice(0, 10),
          end_date: null,
          category_id: categoryId || null,
        });
      }

      if (kind === "goal") {
        Object.assign(common, {
          target_amount: Number(amount),
          saved_amount: 0,
          target_date: null,
        });
      }

      await create(common);

      setName("");
      setAmount("0");
      setCategoryId("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save item."
      );
    } finally {
      setSaving(false);
    }
  }

  const money = (n: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(n || 0);

  return (
    <div className="space-y-4">
      <form
        onSubmit={submit}
        className="nocfi-card space-y-3"
      >
        <h3 className="font-semibold">
          Add {title.toLowerCase()}
        </h3>

        <input
          className="nocfi-input w-full"
          aria-label={`${title} name`}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder={`${title} name`}
          required
          maxLength={80}
        />

        {(kind === "account" ||
          kind === "category" ||
          kind === "budget") && (
          <select
            className="nocfi-input w-full"
            aria-label={`${title} type`}
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setError("");
            }}
          >
            {(kind === "account"
              ? ["cash", "bank", "savings", "wallet", "other"]
              : kind === "category"
                ? ["expense", "income"]
                : ["weekly", "monthly", "yearly"]
            ).map((value) => (
              <option key={value} value={value}>
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        )}

        {(kind === "account" ||
          kind === "budget" ||
          kind === "goal") && (
          <input
            className="nocfi-input w-full"
            type="number"
            aria-label="Amount"
            min="0"
            max="999999999999"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="Amount"
          />
        )}

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          className="nocfi-primary-button w-full"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving..." : `Save ${title}`}
        </button>

        <p className="text-xs opacity-70">
          Saved on this device first. Google Sheets backup runs when online.
        </p>
      </form>

      <section className="nocfi-card">
        <h3 className="font-semibold mb-3">
          Your {kind === "category" ? "categories" : `${kind}s`}
        </h3>

        {loading ? (
          <p>Loading from this device…</p>
        ) : visibleItems.length === 0 ? (
          <p>No {kind}s yet.</p>
        ) : (
          <div className="space-y-3">
            {visibleItems.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 border-b py-2"
              >
                <div>
                  <strong>{item.name}</strong>

                  <p className="text-sm opacity-70">
                    {kind === "account"
                      ? `${item.type} · ${money(item.opening_balance)}`
                      : kind === "category"
                        ? item.type
                        : kind === "budget"
                          ? `${money(item.amount)} · ${item.period}`
                          : `${money(item.saved_amount)} saved of ${money(item.target_amount)}`}
                  </p>
                </div>

                <button
                  type="button"
                  className="text-sm text-red-600"
                  onClick={() => {
                    if (confirm(`Delete ${item.name}?`)) {
                      void remove(item.id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}