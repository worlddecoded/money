"use client";

import { useMemo, useState } from "react";
import TransactionFilters from "./TransactionFilters";
import TransactionList from "./TransactionList";
import type { TransactionRecord } from "./types";

type Props = {
  transactions: TransactionRecord[];
  onEdit?: (transaction: TransactionRecord) => void;
  onDelete?: (id: string) => void;
};

export default function TransactionManager({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch = [
        transaction.title,
        transaction.category_name,
        transaction.account_name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType = type === "all" || transaction.type === type;
      const matchesFrom = !from || transaction.date >= from;
      const matchesTo = !to || transaction.date <= to;

      return matchesSearch && matchesType && matchesFrom && matchesTo;
    });
  }, [transactions, search, type, from, to]);

  return (
    <div className="nocfi-transaction-manager">
      <TransactionFilters
        search={search}
        type={type}
        from={from}
        to={to}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onFromChange={setFrom}
        onToChange={setTo}
      />

      <p className="nocfi-results-count">
        {filtered.length} transaction{filtered.length === 1 ? "" : "s"}
      </p>

      <TransactionList
        transactions={filtered}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}