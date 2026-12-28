import { NextRequest, NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const limit = Math.min(
      Math.max(
        Number(request.nextUrl.searchParams.get("limit")) || 20,
        1
      ),
      100
    );

    const { data, error } = await supabaseAdmin
      .from("notification_logs")
      .select("id, title, message, type, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error("Notification API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve notifications" },
      { status: 500 }
    );
  }
}