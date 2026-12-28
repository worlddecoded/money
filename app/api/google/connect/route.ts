import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";

import { getAuthenticatedUser } from "@/lib/auth";
import {
  createGoogleOAuthClient,
  GOOGLE_SCOPES,
} from "@/lib/google/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const state = randomBytes(32).toString("hex");

  const cookieStore = await cookies();

  cookieStore.set("nocfi_google_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const oauth = createGoogleOAuthClient();

  const url = oauth.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_SCOPES,
    state,
  });

  return NextResponse.redirect(url);
}