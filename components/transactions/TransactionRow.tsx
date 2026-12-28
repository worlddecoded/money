
import {
  ArrowDownLeft,
  ArrowUpRight,
  MoreHorizontal,
} from "lucide-react";
import Badge from "../ui/Badge";
import { formatCurrency } from "../dashboard/formatCurrency";
import type { TransactionRecord } from "./types";

type Props = {
  transaction: TransactionRecord;
  onEdit?: (transaction: TransactionRecord) => void;
  onDelete?: (id: string) => void;
};

export default function TransactionRow({
  transaction,
  onEdit,
  onDelete,
}: Props) {
  const income = transaction.type === "income";

  const categoryName =
    transaction.category_name?.trim() ||
    "Uncategorised";

  const accountName =
    transaction.account_name?.trim() ||
    "Account";

  return (
    <div className="nocfi-transaction-row">
      <div className={`nocfi-transaction-icon ${income ? "income" : "expense"}`}>
        {income ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
      </div>

      <div className="nocfi-transaction-info">
        <strong>{transaction.title}</strong>

        <span>
          {categoryName} · {accountName}
        </span>

        <small>{transaction.date}</small>
      </div>

      <div className="nocfi-transaction-amount">
        <strong className={income ? "amount-income" : "amount-expense"}>
          {income ? "+" : "-"}
          {formatCurrency(Math.abs(transaction.amount))}
        </strong>

        <Badge variant={income ? "success" : "neutral"}>
          {transaction.type}
        </Badge>
      </div>

      {(onEdit || onDelete) && (
        <div className="nocfi-transaction-actions">
          <details>
            <summary aria-label="Transaction options">
              <MoreHorizontal size={20} />
            </summary>

            <div className="nocfi-dropdown">
              {onEdit && (
                <button type="button" onClick={() => onEdit(transaction)}>
                  Edit
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  className="danger-text"
                  onClick={() => onDelete(transaction.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
