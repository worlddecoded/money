"use client";

import Input from "../ui/Input";
import Select from "../ui/Select";

type Props = {
  search: string;
  type: string;
  from: string;
  to: string;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
};

export default function TransactionFilters({
  search,
  type,
  from,
  to,
  onSearchChange,
  onTypeChange,
  onFromChange,
  onToChange,
}: Props) {
  return (
    <div className="nocfi-transaction-filters">
      <Input
        label="Search"
        placeholder="Search transactions..."
        maxLength={100}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <Select
        label="Type"
        value={type}
        onChange={(event) => onTypeChange(event.target.value)}
        options={[
          { label: "All transactions", value: "all" },
          { label: "Income", value: "income" },
          { label: "Expenses", value: "expense" },
        ]}
      />

      <Input
        label="From"
        type="date"
        min="1900-01-01"
        max="2100-12-31"
        value={from}
        onChange={(event) => onFromChange(event.target.value)}
      />

      <Input
        label="To"
        type="date"
        min="1900-01-01"
        max="2100-12-31"
        value={to}
        onChange={(event) => onToChange(event.target.value)}
      />
    </div>
  );
}