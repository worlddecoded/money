
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, connected: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("google_connections")
      .select(
        "google_email, spreadsheet_id, is_connected, updated_at, last_synced_at"
      )
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Google status database error:", error);

      return NextResponse.json(
        {
          success: false,
          connected: false,
          error: "Unable to retrieve Google connection",
        },
        { status: 500 }
      );
    }

    const connected = Boolean(
      data?.is_connected && data?.spreadsheet_id
    );

    return NextResponse.json({
      success: true,
      data: {
        connected,
        email: data?.google_email ?? null,
        spreadsheetId: data?.spreadsheet_id ?? null,
        updatedAt: data?.updated_at ?? null,
        lastSyncedAt: data?.last_synced_at ?? null,
      },
    });
  } catch (error) {
    console.error("Google status route error:", error);

    return NextResponse.json(
      {
        success: false,
        connected: false,
        error: "Unable to check Google connection",
      },
      { status: 500 }
    );
  }
}
