import EmptyState from "../ui/EmptyState";
import TransactionRow from "./TransactionRow";
import type { TransactionRecord } from "./types";

type Props = {
  transactions: TransactionRecord[];
  onEdit?: (transaction: TransactionRecord) => void;
  onDelete?: (id: string) => void;
};

export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  if (!transactions.length) {
    return (
      <EmptyState
        title="No transactions found"
        description="Try changing your filters or add a new transaction."
      />
    );
  }

  return (
    <div className="nocfi-transaction-list">
      {transactions.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          transaction={transaction}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}