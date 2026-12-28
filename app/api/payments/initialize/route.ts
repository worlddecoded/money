import { randomUUID } from "crypto";
import { NextRequest } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/api-response";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { flutterwaveRequest } from "@/lib/flutterwave/client";
import type {
  FlutterwavePaymentResponse,
} from "@/lib/flutterwave/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const amount = Number(
      process.env.NOCFI_MONTHLY_PRICE || 750
    );

    const currency =
      process.env.NOCFI_CURRENCY || "NGN";

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      return errorResponse("Application URL is missing", 500);
    }

    const txRef = `NOCFI-${randomUUID()}`;

    const { error: insertError } = await supabaseAdmin
      .from("payments")
      .insert({
        user_id: user.id,
        provider: "flutterwave",
        reference: txRef,
        amount,
        currency,
        status: "pending",
      });

    if (insertError) {
      throw insertError;
    }

    const payment = await flutterwaveRequest<FlutterwavePaymentResponse>(
      "/payments",
      {
        method: "POST",
        body: JSON.stringify({
          tx_ref: txRef,
          amount,
          currency,
          redirect_url: `${appUrl}/payment/callback`,
          customer: {
            email: user.email,
            name:
              user.user_metadata?.full_name || "NOCFI User",
          },
          customizations: {
            title: "NOCFI Monthly Subscription",
            description: "NOCFI monthly membership",
            logo: `${appUrl}/icons/icon-512.png`,
          },
          meta: {
            user_id: user.id,
            product: "NOCFI_SUBSCRIPTION",
          },
        }),
      }
    );

    return successResponse({
      checkout_url: payment.data.link,
      reference: txRef,
      amount,
      currency,
    });
  } catch (error) {
    console.error(
      "Payment initialization error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return errorResponse(
      "Unable to initialize payment",
      500
    );
  }
}