import type { sheets_v4 } from "googleapis";

export const SHEETS = {
  transaction: { title: "Transactions", headers: ["Transaction ID","Type","Amount","Account ID","Category ID","Description","Date","Note","Created At","Updated At","Deleted At"], fields: ["id","type","amount","account_id","category_id","title","transaction_date","note","created_at","updated_at","deleted_at"] },
  account: { title: "Accounts", headers: ["Account ID","Name","Type","Opening Balance","Currency","Created At","Updated At","Deleted At"], fields: ["id","name","type","opening_balance","currency","created_at","updated_at","deleted_at"] },
  category: { title: "Categories", headers: ["Category ID","Name","Type","Icon","Color","Is Default","Created At","Updated At","Deleted At"], fields: ["id","name","type","icon","color","is_default","created_at","updated_at","deleted_at"] },
  budget: { title: "Budgets", headers: ["Budget ID","Name","Category ID","Amount","Period","Start Date","End Date","Created At","Updated At","Deleted At"], fields: ["id","name","category_id","amount","period","start_date","end_date","created_at","updated_at","deleted_at"] },
  goal: { title: "Goals", headers: ["Goal ID","Name","Target Amount","Saved Amount","Target Date","Created At","Updated At","Deleted At"], fields: ["id","name","target_amount","saved_amount","target_date","created_at","updated_at","deleted_at"] },
} as const;

export type Kind = keyof typeof SHEETS;
export type Change = { id: string } & Record<string, unknown>;
type Row = unknown[];

const KINDS = Object.keys(SHEETS) as Kind[];
const NUMBERS = new Set(["amount", "opening_balance", "target_amount", "saved_amount"]);
const NULLABLE = new Set(["note", "icon", "color", "category_id", "end_date", "target_date", "deleted_at"]);

const column = (kind: Kind) => String.fromCharCode(64 + SHEETS[kind].headers.length);
const range = (kind: Kind, from = "A1", to = column(kind)) => `'${SHEETS[kind].title}'!${from}:${to}`;
const time = (value: unknown) => new Date(String(value || 0)).getTime() || 0;

/** Adds any missing tab or header row. Never creates a spreadsheet. */
export async function ensureTabs(sheets: sheets_v4.Sheets, spreadsheetId: string) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
  const titles = new Set((meta.data.sheets ?? []).map((s) => s.properties?.title));
  const missing = KINDS.filter((kind) => !titles.has(SHEETS[kind].title));

  if (missing.length) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: missing.map((kind) => ({ addSheet: { properties: { title: SHEETS[kind].title } } })) },
    });
  }

  const headers = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: KINDS.map((kind) => range(kind, "A1", `${column(kind)}1`)),
  });
  const stale = KINDS.filter(
    (kind, i) => (headers.data.valueRanges?.[i]?.values?.[0] ?? []).join("|") !== SHEETS[kind].headers.join("|")
  );

  if (stale.length) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: stale.map((kind) => ({ range: range(kind, "A1", `${column(kind)}1`), values: [[...SHEETS[kind].headers]] })),
      },
    });
  }
}

export function parseRows(kind: Kind, values: Row[]) {
  const byId = new Map<string, Record<string, unknown>>();

  for (const row of values.slice(1)) {
    if (!row[0]) continue;
    const record: Record<string, unknown> = {};

    SHEETS[kind].fields.forEach((field, i) => {
      const value = row[i] ?? "";
      if (NUMBERS.has(field)) record[field] = Number(value) || 0;
      else if (field === "is_default") record[field] = value === true || value === "TRUE";
      else if (NULLABLE.has(field) && value === "") record[field] = null;
      else record[field] = String(value);
    });

    const previous = byId.get(String(record.id));
    if (!previous || time(record.updated_at) >= time(previous.updated_at)) byId.set(String(record.id), record);
  }

  return [...byId.values()];
}

async function readValues(sheets: sheets_v4.Sheets, spreadsheetId: string, kinds: Kind[]) {
  const result = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: kinds.map((kind) => range(kind)),
    // Numbers come back as numbers even if the person formats a column as currency.
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "FORMATTED_STRING",
  });
  return kinds.map((_, i) => (result.data.valueRanges?.[i]?.values ?? []) as Row[]);
}

export async function readAll(sheets: sheets_v4.Sheets, spreadsheetId: string) {
  const all = await readValues(sheets, spreadsheetId, KINDS);
  return Object.fromEntries(KINDS.map((kind, i) => [kind, parseRows(kind, all[i])])) as Record<Kind, Record<string, unknown>[]>;
}

/** Writes changes by stable ID. A row that is newer in the sheet is left alone. */
export async function writeChanges(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  changes: Partial<Record<Kind, Change[]>>
) {
  const kinds = KINDS.filter((kind) => changes[kind]?.length);
  const skipped: string[] = [];
  let count = 0;
  if (!kinds.length) return { count, skipped };

  const current = await readValues(sheets, spreadsheetId, kinds);

  for (const [index, kind] of kinds.entries()) {
    const fields = SHEETS[kind].fields;
    const updatedColumn = (fields as readonly string[]).indexOf("updated_at");
    const existing = new Map<string, { row: number; updated: number }>();

    current[index].forEach((row, i) => {
      if (i && row[0]) existing.set(String(row[0]), { row: i + 1, updated: time(row[updatedColumn]) });
    });

    const updates: { range: string; values: Row[] }[] = [];
    const appends: Row[] = [];

    for (const item of changes[kind]!) {
      const values = fields.map((field) => item[field] ?? "");
      const match = existing.get(item.id);

      if (!match) appends.push(values);
      else if (match.updated > time(item.updated_at)) {
        skipped.push(item.id);
        continue;
      } else updates.push({ range: range(kind, `A${match.row}`, `${column(kind)}${match.row}`), values: [values] });
      count++;
    }

    if (updates.length) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        requestBody: { valueInputOption: "RAW", data: updates },
      });
    }
    if (appends.length) {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `'${SHEETS[kind].title}'!A:${column(kind)}`,
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: { values: appends },
      });
    }
  }

  return { count, skipped };
}
