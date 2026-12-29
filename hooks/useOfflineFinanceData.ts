"use client";

import { useCallback, useEffect, useState } from "react";
import { listLocal, saveLocal, removeLocal, seedDefaultCategories } from "@/lib/offline/finance-data";
import { DATA_SYNCED, LOCAL_CHANGE } from "@/lib/offline/events";
import type { FinanceAccount, FinanceCategory, FinanceBudget, FinanceGoal } from "@/types/finance";

type Kind = "account" | "category" | "budget" | "goal";

export function useOfflineFinanceData<T extends FinanceAccount | FinanceCategory | FinanceBudget | FinanceGoal>(
  kind: Kind,
  userId: string
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      if (userId && kind === "category") await seedDefaultCategories(userId);
      setItems(userId ? await listLocal<T>(kind, userId) : []);
    } finally {
      setLoading(false);
    }
  }, [kind, userId]);

  useEffect(() => {
    const onChange = () => void refresh();
    const events = ["focus", LOCAL_CHANGE, DATA_SYNCED];

    queueMicrotask(onChange);
    events.forEach((name) => window.addEventListener(name, onChange));
    return () => events.forEach((name) => window.removeEventListener(name, onChange));
  }, [refresh]);

  const save = useCallback(
    (input: Record<string, unknown>, id?: string) => saveLocal<T>(kind, userId, input, id),
    [kind, userId]
  );
  const remove = useCallback((id: string) => removeLocal(kind, userId, id), [kind, userId]);

  return { items, loading, refresh, save, remove };
}
