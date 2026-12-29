import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ success: false, error: "Please sign in again." }, { status: 401 });

    const [profile, google] = await Promise.all([
      supabaseAdmin.from("profiles").select("full_name, currency").eq("id", user.id).maybeSingle(),
      supabaseAdmin.from("google_connections").select("is_connected, spreadsheet_id, google_email").eq("user_id", user.id).maybeSingle(),
    ]);
    if (profile.error) throw profile.error;

    return NextResponse.json(
      {
        success: true,
        data: {
          email: user.email ?? null,
          createdAt: user.created_at,
          fullName: profile.data?.full_name?.trim() ?? "",
          currency: profile.data?.currency ?? "NGN",
          googleConnected: Boolean(google.data?.is_connected && google.data?.spreadsheet_id),
          googleEmail: google.data?.google_email ?? null,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Account lookup failed:", error);
    return NextResponse.json({ success: false, error: "We couldn’t load your account." }, { status: 500 });
  }
}
