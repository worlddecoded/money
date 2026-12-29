import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth";
import { getUserSheetsClient } from "@/lib/google/get-user-sheets-client";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SHEETS, ensureTabs, readAll, writeChanges } from "@/lib/google/sync";
import { googleErrorMessage } from "@/lib/google/messages";

export const dynamic = "force-dynamic";

const cell = z.union([z.string().max(50000), z.number().finite(), z.boolean(), z.null()]);
const changeSchema = z.object({ id: z.string().uuid(), operation: z.enum(["upsert", "delete"]) }).catchall(cell);
const bodySchema = z.object({
  changes: z
    .record(z.string(), z.array(changeSchema).max(10000))
    .refine((v) => Object.keys(v).every((k) => k in SHEETS), "Unknown data type"),
});

const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

function failure(error: unknown) {
  console.error("Google Sheets sync failed:", error);
  const e = error as { message?: string; status?: number; code?: number };
  const status = Number(e?.status ?? e?.code);
  const message = e?.message ?? "";

  if (/invalid_grant|authorization expired/i.test(message) || status === 401) {
    return fail("Your Google authorisation has expired. Reconnect your Google account.", 409);
  }
  if (/Connect Google Sheets/.test(message)) return fail("Connect your Google account to back up your records.", 409);
  if (status === 403 || status === 404) return fail(googleErrorMessage("google_recovery_required"), 409);
  if (status === 429) return fail("Google is busy right now. Your changes are saved here and will sync later.", 429);
  return fail("Google Sheets couldn’t be reached. Your changes are saved on this device.", 503);
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return fail("Please sign in again to sync.", 401);

    const { sheets, spreadsheetId } = await getUserSheetsClient(user.id);
    await ensureTabs(sheets, spreadsheetId);
    const all = await readAll(sheets, spreadsheetId);
    const data = Object.fromEntries(
      Object.entries(all).map(([kind, rows]) => [kind, rows.map((row) => ({ ...row, user_id: user.id }))])
    );
    return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return fail("Please sign in again to sync.", 401);

    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      console.error("Invalid sync payload:", parsed.error.issues.slice(0, 5));
      return fail("Some changes couldn’t be read, so they were not backed up.", 400);
    }

    const { sheets, spreadsheetId } = await getUserSheetsClient(user.id);
    await ensureTabs(sheets, spreadsheetId);
    const { count, skipped } = await writeChanges(sheets, spreadsheetId, parsed.data.changes);

    const syncedAt = new Date().toISOString();
    await supabaseAdmin.from("google_connections").update({ last_synced_at: syncedAt }).eq("user_id", user.id);
    return NextResponse.json({ success: true, data: { count, skipped, syncedAt } });
  } catch (error) {
    return failure(error);
  }
}
