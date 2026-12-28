import { nocfiDB, type EntityName } from "./database";
import type {
  FinanceAccount,
  FinanceCategory,
  FinanceBudget,
  FinanceGoal,
} from "@/types/finance";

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
}

export async function seedDefaultCategories(userId: string) {
  if (!userId) return;

  const defaults = [
    ...[
      "Food",
      "Transport",
      "Housing",
      "Shopping",
      "Health",
      "Utilities",
      "Education",
      "Entertainment",
      "Other",
    ].map((name) => ({
      name,
      type: "expense" as const,
    })),

    ...[
      "Salary",
      "Business",
      "Investment",
      "Gift",
      "Other income",
    ].map((name) => ({
      name,
      type: "income" as const,
    })),
  ];

  await nocfiDB.transaction(
    "rw",
    nocfiDB.categories,
    nocfiDB.syncQueue,
    async () => {
      const existing = await nocfiDB.categories
        .where("user_id")
        .equals(userId)
        .toArray();

      const existingKeys = new Set(
        existing
          .filter((category) => !category.deleted_at)
          .map(
            (category) =>
              `${category.type}:${category.name.trim().toLowerCase()}`
          )
      );

      const now = new Date().toISOString();

      for (const category of defaults) {
        const key = `${category.type}:${category.name.toLowerCase()}`;

        if (existingKeys.has(key)) continue;

        const id = crypto.randomUUID();

        await nocfiDB.categories.put({
          id,
          user_id: userId,
          name: category.name,
          type: category.type,
          icon: null,
          color: null,
          is_default: true,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        });

        await nocfiDB.syncQueue.put({
          id,
          user_id: userId,
          entity: "category",
          operation: "upsert",
          created_at: Date.now(),
        });

        existingKeys.add(key);
      }
    }
  );
}