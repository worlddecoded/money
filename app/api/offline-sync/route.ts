import { NextResponse } from "next/server";
// Transaction data must never be persisted to Supabase. This legacy endpoint is
// intentionally disabled so old clients cannot accidentally upload transactions.
export async function GET() {
  return NextResponse.json({ error: "This endpoint is retired. Transactions are stored locally and backed up to Google Sheets." }, { status: 410 });
}
export async function POST() {
  return NextResponse.json({ error: "This endpoint is retired. Use /api/sync for Google Sheets backup." }, { status: 410 });
}
