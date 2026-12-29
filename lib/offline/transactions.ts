
import { nocfiDB } from "./database";
import { getDeviceId } from "./device";
import { LOCAL_CHANGE, emit } from "./events";
import type {
  OfflineTransaction,
  TransactionType,
  FinanceCategory,
  FinanceAccount,
} from "@/types/finance";

type CreateTransactionInput = {
  user_id: string;
  account_id: string;
  category_id: string;
  title: string;
  amount: number;
  type: TransactionType;
  transaction_date: string;
  note?: string;
};

export type OfflineTransactionWithNames = OfflineTransaction & {
  category_name: string;
  account_name: string;
};

export async function saveOfflineTransaction(
  input: CreateTransactionInput
) {
  if (!input.user_id) throw new Error("User is not authenticated.");
  if (!input.title.trim()) throw new Error("Description is required.");
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const transaction: OfflineTransaction = {
    id,
    user_id: input.user_id,
    account_id: input.account_id,
    category_id: input.category_id,
    title: input.title.trim(),
    amount: input.amount,
    type: input.type,
    transaction_date: input.transaction_date,
    note: input.note?.trim() || null,
    device_id: getDeviceId(),
    created_at: now,
    updated_at: now,
    deleted_at: null,
    sync_status: "pending",
    local_updated_at: Date.now(),
  };

  await nocfiDB.transaction(
    "rw",
    nocfiDB.transactions,
    nocfiDB.syncQueue,
    async () => {
      await nocfiDB.transactions.put(transaction);

      await nocfiDB.syncQueue.put({
        id,
        user_id: input.user_id,
        entity: "transaction",
        operation: "upsert",
        created_at: Date.now(),
      });
    }
  );

  emit(LOCAL_CHANGE);
  return transaction;
}

export async function getOfflineTransactions(
  userId: string
): Promise<OfflineTransactionWithNames[]> {
  const [transactions, categories, accounts] = await Promise.all([
    nocfiDB.transactions
      .where("user_id")
      .equals(userId)
      .filter((transaction) => !transaction.deleted_at)
      .toArray(),

    nocfiDB.categories
      .where("user_id")
      .equals(userId)
      .filter((category) => !category.deleted_at)
      .toArray(),

    nocfiDB.accounts
      .where("user_id")
      .equals(userId)
      .filter((account) => !account.deleted_at)
      .toArray(),
  ]);

  const categoryMap = new Map(
    (categories as FinanceCategory[]).map((category) => [
      category.id,
      category.name,
    ])
  );

  const accountMap = new Map(
    (accounts as FinanceAccount[]).map((account) => [
      account.id,
      account.name,
    ])
  );

  return (transactions as OfflineTransaction[])
    .map((transaction) => ({
      ...transaction,
      category_name:
        categoryMap.get(transaction.category_id) ?? "Uncategorised",
      account_name:
        accountMap.get(transaction.account_id) ?? "Unknown account",
    }))
    .sort(
      (a, b) =>
        new Date(b.transaction_date).getTime() -
        new Date(a.transaction_date).getTime()
    );
}

export async function updateOfflineTransaction(
  id: string,
  userId: string,
  changes: Partial<CreateTransactionInput>
) {
  const existing = await nocfiDB.transactions.get(id);

  if (!existing || existing.user_id !== userId) {
    throw new Error("Transaction not found.");
  }

  const updated: OfflineTransaction = {
    ...existing,
    ...changes,
    title: changes.title?.trim() ?? existing.title,
    amount: changes.amount ?? existing.amount,
    note:
      changes.note !== undefined
        ? changes.note.trim() || null
        : existing.note,
    updated_at: new Date().toISOString(),
    local_updated_at: Date.now(),
    sync_status: "pending",
  };

  await nocfiDB.transaction(
    "rw",
    nocfiDB.transactions,
    nocfiDB.syncQueue,
    async () => {
      await nocfiDB.transactions.put(updated);

      await nocfiDB.syncQueue.put({
        id,
        user_id: userId,
        entity: "transaction",
        operation: "upsert",
        created_at: Date.now(),
      });
    }
  );

  emit(LOCAL_CHANGE);
  return updated;
}

export async function deleteOfflineTransaction(
  id: string,
  userId: string
) {
  const existing = await nocfiDB.transactions.get(id);

  if (!existing || existing.user_id !== userId) {
    throw new Error("Transaction not found.");
  }

  const now = new Date().toISOString();

  const updated: OfflineTransaction = {
    ...existing,
    deleted_at: now,
    updated_at: now,
    local_updated_at: Date.now(),
    sync_status: "pending",
  };

  await nocfiDB.transaction(
    "rw",
    nocfiDB.transactions,
    nocfiDB.syncQueue,
    async () => {
      await nocfiDB.transactions.put(updated);

      await nocfiDB.syncQueue.put({
        id,
        user_id: userId,
        entity: "transaction",
        operation: "delete",
        created_at: Date.now(),
      });
    }
  );

  emit(LOCAL_CHANGE);
}
