import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SETUP_FLAG, isSetupComplete } from "@/lib/setup/server";

export const dynamic = "force-dynamic";

const METHODS = ["standalone", "prompt-installed", "self-confirmed"];

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Please sign in to continue." }, { status: 401 });
    }
    if (isSetupComplete(user)) return NextResponse.json({ success: true });

    const body = await request.json().catch(() => null);
    const method = METHODS.includes(body?.installMethod) ? body.installMethod : null;
    if (!method) {
      return NextResponse.json({ success: false, error: "Finish the install step first." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("google_connections")
      .select("spreadsheet_id, is_connected")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;

    if (!data?.is_connected || !data.spreadsheet_id) {
      return NextResponse.json(
        { success: false, error: "Connect your Google account before finishing setup." },
        { status: 409 }
      );
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        ...user.app_metadata,
        [SETUP_FLAG]: new Date().toISOString(),
        nocfi_install_method: method,
      },
    });
    if (updateError) throw updateError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Setup completion failed:", error);
    return NextResponse.json(
      { success: false, error: "We couldn’t save your setup. Please try again." },
      { status: 500 }
    );
  }
}
