import { nocfiDB, type EntityName } from "./database";
import { DATA_SYNCED, SYNC_STATE, emit } from "./events";
import { isNetworkError } from "@/lib/errors";

const ENTITIES: EntityName[] = ["transaction", "account", "category", "budget", "goal"];

type Row = Record<string, unknown> & { id: string };

const entityTable = (entity: EntityName) =>
  ({
    transaction: nocfiDB.transactions,
    account: nocfiDB.accounts,
    category: nocfiDB.categories,
    budget: nocfiDB.budgets,
    goal: nocfiDB.goals,
  })[entity];

const stamp = (row?: Record<string, unknown>) => new Date(String(row?.updated_at || 0)).getTime() || 0;

const pulledKey = (userId: string) => `nocfi_pulled:${userId}`;

/** True once this device has downloaded the person's spreadsheet at least once. */
export function hasPulled(userId: string) {
  try {
    return Boolean(localStorage.getItem(pulledKey(userId)));
  } catch {
    return false;
  }
}

async function request(init: RequestInit, fallback: string) {
  const response = await fetch("/api/sync", init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.success) throw new Error(body.error || fallback);
  return body.data;
}

async function run(userId: string) {
  // 1. Fetch Google Sheets first.
  const remote = await request(
    { method: "GET", cache: "no-store" },
    "We couldn’t refresh from Google Sheets. Your local data is safe."
  );

  const tables = [...ENTITIES.map(entityTable), nocfiDB.syncQueue];

  // 2. Merge into IndexedDB. The newer updated_at wins, including over queued edits.
  await nocfiDB.transaction("rw", tables, async () => {
    for (const entity of ENTITIES) {
      const table = entityTable(entity);

      for (const item of (remote?.[entity] ?? []) as Row[]) {
        if (!item.id || item.user_id !== userId) continue;
        const local = (await table.get(item.id)) as Record<string, unknown> | undefined;
        const pending = await nocfiDB.syncQueue.get(item.id);

        if (local) {
          if (pending ? stamp(item) <= stamp(local) : stamp(item) < stamp(local)) continue;
        }

        await table.put({
          ...item,
          ...(entity === "transaction" ? { sync_status: "synced", local_updated_at: stamp(item) } : {}),
        } as never);
        if (pending) await nocfiDB.syncQueue.delete(item.id);
      }
    }
  });

  // 3. Send what is still queued.
  const queue = await nocfiDB.syncQueue.where("user_id").equals(userId).toArray();
  const changes: Partial<Record<EntityName, Row[]>> = {};
  const sent = new Map<string, number>();

  for (const item of queue) {
    const row = (await entityTable(item.entity).get(item.id)) as Row | undefined;
    if (!row) {
      await nocfiDB.syncQueue.delete(item.id);
      continue;
    }
    sent.set(item.id, stamp(row));
    (changes[item.entity] ??= []).push({ ...row, operation: item.operation });
  }

  let syncedAt = new Date().toISOString();

  if (sent.size) {
    const pushed = await request(
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes }) },
      "Google Sheets backup failed. Your local data is safe."
    );
    syncedAt = pushed?.syncedAt ?? syncedAt;
    const skipped = new Set<string>(pushed?.skipped ?? []);

    await nocfiDB.transaction("rw", tables, async () => {
      for (const item of queue) {
        if (!sent.has(item.id) || skipped.has(item.id)) continue;
        const now = (await entityTable(item.entity).get(item.id)) as Record<string, unknown> | undefined;
        // Edited again while uploading: leave it queued for the next run.
        if (!now || stamp(now) !== sent.get(item.id)) continue;
        await nocfiDB.syncQueue.delete(item.id);
        if (item.entity === "transaction") await nocfiDB.transactions.update(item.id, { sync_status: "synced" });
      }
    });
  }

  try {
    localStorage.setItem(pulledKey(userId), syncedAt);
  } catch {
    // Not essential.
  }
  emit(DATA_SYNCED);
  return { syncedCount: sent.size, syncedAt };
}

const errorKey = (userId: string) => `nocfi_sync_error:${userId}`;

/** The last problem that needs the person's attention, if the latest sync failed. */
export function getSyncError(userId: string) {
  try {
    return localStorage.getItem(errorKey(userId)) ?? "";
  } catch {
    return "";
  }
}

function recordSyncError(userId: string, message: string) {
  try {
    if (message) localStorage.setItem(errorKey(userId), message);
    else localStorage.removeItem(errorKey(userId));
  } catch {
    // The message is still returned to whoever asked for the sync.
  }
  emit(SYNC_STATE);
}

let inFlight: ReturnType<typeof run> | null = null;

export function synchronizeTransactions(userId: string) {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return Promise.reject(new Error("You’re offline. Your data remains on this device."));
  }
  // One sync at a time, across callers and (where supported) across tabs.
  const locked = async () =>
    navigator.locks ? await navigator.locks.request("nocfi-sync", () => run(userId)) : await run(userId);
  inFlight ??= locked()
    .then((result) => {
      recordSyncError(userId, "");
      return result;
    })
    .catch((error) => {
      // A dropped connection is normal for an offline-first app; don't raise an alarm.
      if (!isNetworkError(error)) recordSyncError(userId, (error as Error).message);
      throw error;
    })
    .finally(() => {
    inFlight = null;
  });
  return inFlight;
}
