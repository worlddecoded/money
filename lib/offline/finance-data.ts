import { nocfiDB, type EntityName } from "./database";
import type {
  FinanceAccount,
  FinanceCategory,
  FinanceBudget,
  FinanceGoal,
} from "@/types/finance";
import { LOCAL_CHANGE, emit } from "./events";
import { hasPulled, synchronizeTransactions } from "./sync-engine";

type FinanceEntity =
  | FinanceAccount
  | FinanceCategory
  | FinanceBudget
  | FinanceGoal;

type FinanceKind = Exclude<EntityName, "transaction">;

const tableFor = (entity: FinanceKind) =>
  ({
    account: nocfiDB.accounts,
    category: nocfiDB.categories,
    budget: nocfiDB.budgets,
    goal: nocfiDB.goals,
  })[entity];

export async function listLocal<T extends FinanceEntity>(
  entity: FinanceKind,
  userId: string
): Promise<T[]> {
  return (
    (await tableFor(entity)
      .where("user_id")
      .equals(userId)
      .toArray())
      .filter((item) => !item.deleted_at) as T[]
  );
}

export async function saveLocal<T extends FinanceEntity>(
  entity: FinanceKind,
  userId: string,
  input: Record<string, unknown>,
  id?: string
): Promise<T> {
  const now = new Date().toISOString();

  const record = {
    ...input,
    id: id || crypto.randomUUID(),
    user_id: userId,
    created_at: (input.created_at as string) || now,
    updated_at: now,
    deleted_at: null,
  } as FinanceEntity;

  await nocfiDB.transaction(
    "rw",
    tableFor(entity),
    nocfiDB.syncQueue,
    async () => {
      await tableFor(entity).put(record as never);

      await nocfiDB.syncQueue.put({
        id: record.id,
        user_id: userId,
        entity,
        operation: "upsert",
        created_at: Date.now(),
      });
    }
  );

  emit(LOCAL_CHANGE);
  return record as T;
}

export async function removeLocal(
  entity: FinanceKind,
  userId: string,
  id: string
) {
  const table = tableFor(entity);
  const item = await table.get(id);

  if (!item || item.user_id !== userId) {
    throw new Error("Record not found");
  }

  const now = new Date().toISOString();

  const updated = {
    ...item,
    deleted_at: now,
    updated_at: now,
  };

  await nocfiDB.transaction(
    "rw",
    table,
    nocfiDB.syncQueue,
    async () => {
      await table.put(updated as never);

      await nocfiDB.syncQueue.put({
        id,
        user_id: userId,
        entity,
        operation: "delete",
        created_at: Date.now(),
      });
    }
  );

  emit(LOCAL_CHANGE);
}

/** The same default category gets the same ID on every device, so devices merge instead of duplicating. */
async function stableId(text: string) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  hash[6] = (hash[6] & 0x0f) | 0x40;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = [...hash.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export async function seedDefaultCategories(userId: string) {
  if (!userId) return;

  // On a new device, try to download existing categories before adding defaults.
  if (navigator.onLine && !hasPulled(userId)) {
    await Promise.race([
      synchronizeTransactions(userId).catch(() => undefined),
      new Promise((resolve) => setTimeout(resolve, 6000)),
    ]);
  }

  const names = {
    expense: ["Food", "Transport", "Housing", "Shopping", "Health", "Utilities", "Education", "Entertainment", "Other"],
    income: ["Salary", "Business", "Investment", "Gift", "Other income"],
  };

  const defaults = await Promise.all(
    (["expense", "income"] as const).flatMap((type) =>
      names[type].map(async (name) => ({
        name,
        type,
        id: await stableId(`${userId}:${type}:${name.toLowerCase()}`),
      }))
    )
  );

  let added = 0;

  await nocfiDB.transaction("rw", nocfiDB.categories, nocfiDB.syncQueue, async () => {
    const existing = await nocfiDB.categories.where("user_id").equals(userId).toArray();
    // Deleted ones count too, so a removed default does not come back.
    const ids = new Set(existing.map((c) => c.id));
    const keys = new Set(existing.map((c) => `${c.type}:${c.name.trim().toLowerCase()}`));
    // Oldest possible timestamp: anything already in the spreadsheet wins over a seeded default.
    const seededAt = new Date(0).toISOString();

    for (const { id, name, type } of defaults) {
      if (ids.has(id) || keys.has(`${type}:${name.toLowerCase()}`)) continue;

      await nocfiDB.categories.put({
        id, user_id: userId, name, type, icon: null, color: null, is_default: true,
        created_at: seededAt, updated_at: seededAt, deleted_at: null,
      });
      await nocfiDB.syncQueue.put({ id, user_id: userId, entity: "category", operation: "upsert", created_at: Date.now() });
      added++;
    }
  });

  if (added) emit(LOCAL_CHANGE);
}
