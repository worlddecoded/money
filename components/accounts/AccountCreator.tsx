
"use client";

import { useState } from "react";
import { nocfiDB } from "@/lib/offline/database";
import type { FinanceAccount } from "@/types/finance";

type AccountCreatorProps = {
  currency: string;
  userId: string;
};

const ACCOUNT_TYPES: {
  value: FinanceAccount["type"];
  label: string;
}[] = [
  { value: "cash", label: "Cash" },
  { value: "bank", label: "Bank account" },
  { value: "wallet", label: "Mobile money / Wallet" },
  { value: "savings", label: "Savings account" },
  { value: "other", label: "Other" },
];

export default function AccountCreator({
  currency,
  userId,
}: AccountCreatorProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<FinanceAccount["type"]>("bank");
  const [balance, setBalance] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const openingBalance = Number(balance || 0);

    if (!trimmedName) {
      setError("Enter an account name.");
      return;
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      setError("Enter a valid opening balance.");
      return;
    }

    if (!userId) {
      setError("Your session could not be verified. Please sign in again.");
      return;
    }

    setLoading(true);

    try {
      const now = new Date().toISOString();

      await nocfiDB.accounts.add({
        id: crypto.randomUUID(),
        user_id: userId,
        name: trimmedName,
        type,
        currency,
        opening_balance: openingBalance,
        created_at: now,
        updated_at: now,
      });

      setName("");
      setType("bank");
      setBalance("");
      setSuccess("Tracking account added successfully.");
    } catch (err) {
      console.error("Account creation failed:", err);
      setError("Could not save this account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Add tracking account</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add an external account or money source you want to track.
          NOCFI does not hold or move your money.
        </p>
      </div>

      <div>
        <label htmlFor="account-name" className="mb-2 block text-sm font-medium">
          Account name
        </label>
        <input
          id="account-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. GTBank, OPay, Cash"
          maxLength={60}
          required
          className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-[#ED985F]"
        />
      </div>

      <div>
        <label htmlFor="account-type" className="mb-2 block text-sm font-medium">
          Account type
        </label>
        <select
          id="account-type"
          value={type}
          onChange={(e) =>
            setType(e.target.value as FinanceAccount["type"])
          }
          className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-[#ED985F]"
        >
          {ACCOUNT_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="opening-balance" className="mb-2 block text-sm font-medium">
          Opening balance ({currency})
        </label>
        <input
          id="opening-balance"
          type="number"
          min="0"
          max="999999999999"
          step="0.01"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
          placeholder="0.00"
          className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 outline-none focus:border-[#ED985F]"
        />
        <p className="mt-1 text-xs text-gray-500">
          This is only the balance you want NOCFI to track.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-green-600">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#001F3D] px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Adding account..." : "Add tracking account"}
      </button>

      <p className="text-center text-xs text-gray-500">
        No deposits. No withdrawals. No wallet. Just financial tracking.
      </p>
    </form>
  );
}
