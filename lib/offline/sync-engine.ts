
import {
  nocfiDB,
  type EntityName,
  type OfflineQueueItem,
} from "./database";

import type { OfflineTransaction } from "@/types/finance";

const entityTable = (entity: EntityName) =>
  ({
    transaction: nocfiDB.transactions,
    account: nocfiDB.accounts,
    category: nocfiDB.categories,
    budget: nocfiDB.budgets,
    goal: nocfiDB.goals,
  })[entity];

function localStamp(row: Record<string, unknown>) {
  return Number(
    row.local_updated_at ||
      new Date(String(row.updated_at || 0)).getTime() ||
      0
  );
}

export async function synchronizeTransactions(userId: string) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error(
      "Device is offline. Your data remains on this device."
    );
  }

  const queue = await nocfiDB.syncQueue
    .where("user_id")
    .equals(userId)
    .toArray();

  const payload: Record<string, unknown[]> = {};

  for (const entity of [
    "transaction",
    "account",
    "category",
    "budget",
    "goal",
  ] as EntityName[]) {
    const rows = await entityTable(entity)
      .where("user_id")
      .equals(userId)
      .toArray();

    payload[entity] = rows
      .filter((row) =>
        queue.some(
          (q) => q.entity === entity && q.id === row.id
        )
      )
      .map((row) => ({
        ...row,
        operation:
          queue.find(
            (q) => q.entity === entity && q.id === row.id
          )?.operation || "upsert",
      }));
  }

  const versions = new Map(
    queue.map((q) => [
      `${q.entity}:${q.id}`,
      localStamp(
        (payload[q.entity] as Record<string, unknown>[]).find(
          (row) => row.id === q.id
        ) || {}
      ),
    ])
  );

  const push = await fetch("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ changes: payload }),
  });

  const pushed = await push.json().catch(() => ({}));

  if (!push.ok || !pushed.success) {
    throw new Error(
      pushed.error ||
        "Google Sheets backup failed. Your local data is safe."
    );
  }

  const pull = await fetch("/api/sync", {
    method: "GET",
    cache: "no-store",
  });

  const pulled = await pull.json().catch(() => ({}));

  if (!pull.ok || !pulled.success) {
    throw new Error(
      pulled.error ||
        "Could not refresh data from Google Sheets."
    );
  }

  await nocfiDB.transaction(
    "rw",
    [
      nocfiDB.transactions,
      nocfiDB.accounts,
      nocfiDB.categories,
      nocfiDB.budgets,
      nocfiDB.goals,
      nocfiDB.syncQueue,
    ],
    async () => {
      for (const entity of [
        "transaction",
        "account",
        "category",
        "budget",
        "goal",
      ] as EntityName[]) {
        const table = entityTable(entity);

        const remote = (pulled.data?.[entity] ||
          []) as Record<string, unknown>[];

        for (const item of remote) {
          if (!item.id || item.user_id !== userId) continue;

          const pending = await nocfiDB.syncQueue.get(
            String(item.id)
          );

          const existing = await table.get(String(item.id));

          if (pending) continue;

          if (
            !existing ||
            new Date(String(item.updated_at || 0)).getTime() >=
              new Date(
                String(
                  (existing as Record<string, unknown>)
                    .updated_at || 0
                )
              ).getTime()
          ) {
            await table.put({
              ...item,
              ...(entity === "transaction"
                ? {
                    sync_status: "synced",
                    local_updated_at: new Date(
                      String(item.updated_at)
                    ).getTime(),
                  }
                : {}),
            } as never);
          }
        }
      }

      for (const q of queue) {
        const key = `${q.entity}:${q.id}`;
        const now = await entityTable(q.entity).get(q.id);

        if (
          now &&
          localStamp(now as Record<string, unknown>) ===
            versions.get(key)
        ) {
          await nocfiDB.syncQueue.delete(q.id);

          if (q.entity === "transaction") {
            const transaction = now as OfflineTransaction;

            await nocfiDB.transactions.put({
              ...transaction,
              sync_status: "synced",
            });
          }
        }
      }
    }
  );

  return {
    success: true,
    syncedCount: queue.length,
    syncedAt:
      pushed.data?.syncedAt || new Date().toISOString(),
  };
}
