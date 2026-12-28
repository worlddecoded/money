
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getOfflineTransactions,
  saveOfflineTransaction,
  updateOfflineTransaction,
  deleteOfflineTransaction,
  type OfflineTransactionWithNames,
} from "@/lib/offline/transactions";
import type { TransactionType } from "@/types/finance";

type CreateInput = {
  user_id: string;
  account_id: string;
  category_id: string;
  title: string;
  amount: number;
  type: TransactionType;
  transaction_date: string;
  note?: string;
};

export function useOfflineTransactions(userId: string) {
  const [transactions, setTransactions] = useState<
    OfflineTransactionWithNames[]
  >([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getOfflineTransactions(userId);
      setTransactions(data);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();

    const handleChange = () => void refresh();

    window.addEventListener("focus", handleChange);
    window.addEventListener("online", handleChange);

    return () => {
      window.removeEventListener("focus", handleChange);
      window.removeEventListener("online", handleChange);
    };
  }, [refresh]);

  const create = useCallback(
    async (input: Omit<CreateInput, "user_id">) => {
      const result = await saveOfflineTransaction({
        ...input,
        user_id: userId,
      });

      await refresh();
      return result;
    },
    [userId, refresh]
  );

  const update = useCallback(
    async (
      id: string,
      changes: Partial<Omit<CreateInput, "user_id">>
    ) => {
      const result = await updateOfflineTransaction(
        id,
        userId,
        changes
      );

      await refresh();
      return result;
    },
    [userId, refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteOfflineTransaction(id, userId);
      await refresh();
    },
    [userId, refresh]
  );

  return {
    transactions,
    loading,
    refresh,
    create,
    update,
    remove,
  };
}
