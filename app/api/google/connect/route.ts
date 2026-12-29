import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";

import { getAuthenticatedUser } from "@/lib/auth";
import {
  createGoogleOAuthClient,
  GOOGLE_SCOPES,
} from "@/lib/google/client";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const returnTo = request.nextUrl.searchParams.get("returnTo") === "setup" ? "/setup" : "/app/sync";

  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.redirect(`${appUrl}/login`);

    const state = randomBytes(32).toString("hex");
    const cookieStore = await cookies();
    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 600,
    };
    cookieStore.set("nocfi_google_state", state, options);
    cookieStore.set("nocfi_google_return", returnTo, options);

    const url = createGoogleOAuthClient().generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GOOGLE_SCOPES,
      state,
    });

    return NextResponse.redirect(url);
  } catch (error) {
    console.error("Google connect failed:", error);
    return NextResponse.redirect(`${appUrl}${returnTo}?error=connection_failed`);
  }
}
