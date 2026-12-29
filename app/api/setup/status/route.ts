import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { isSetupComplete } from "@/lib/setup/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Please sign in to continue." }, { status: 401 });
    }

    const { data, error } = await supabaseAdmin
      .from("google_connections")
      .select("google_email, spreadsheet_id, is_connected")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: {
        userId: user.id,
        email: user.email ?? null,
        completed: isSetupComplete(user),
        google: {
          connected: Boolean(data?.is_connected && data?.spreadsheet_id),
          email: data?.google_email ?? null,
          hasSpreadsheet: Boolean(data?.spreadsheet_id),
        },
      },
    });
  } catch (error) {
    console.error("Setup status failed:", error);
    return NextResponse.json(
      { success: false, error: "We couldn’t check your setup. Please try again." },
      { status: 500 }
    );
  }
}
