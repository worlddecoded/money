import { NextRequest } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/api-response";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { flutterwaveRequest } from "@/lib/flutterwave/client";
import type {
  FlutterwaveVerificationResponse,
} from "@/lib/flutterwave/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return errorResponse("Unauthorized", 401);
    }

    const { transaction_id } = await request.json();

    const id = Number(transaction_id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return errorResponse("Invalid transaction ID");
    }

    const result =
      await flutterwaveRequest<FlutterwaveVerificationResponse>(
        `/transactions/${id}/verify`,
        { method: "GET" }
      );

    const transaction = result.data;

    if (transaction.status !== "successful") {
      return errorResponse("Payment was not successful");
    }

    const { data: payment, error } = await supabaseAdmin
      .from("payments")
      .select("*")
      .eq("reference", transaction.tx_ref)
      .eq("user_id", user.id)
      .eq("provider", "flutterwave")
      .maybeSingle();

    if (error) throw error;

    if (!payment) {
      return errorResponse("Payment record not found", 404);
    }

    if (
      transaction.currency !== payment.currency ||
      Number(transaction.amount) < Number(payment.amount)
    ) {
      return errorResponse("Payment amount mismatch");
    }

    if (
      transaction.currency !== "NGN" ||
      Number(payment.amount) !== 750
    ) {
      return errorResponse("Invalid subscription payment");
    }

    if (payment.status !== "successful") {
      const { error: updateError } = await supabaseAdmin
        .from("payments")
        .update({
          status: "successful",
          flw_transaction_id: String(transaction.id),
          paid_at: new Date().toISOString(),
        })
        .eq("id", payment.id)
        .eq("status", "pending");

      if (updateError) throw updateError;
    }

    const { error: activationError } = await supabaseAdmin.rpc(
      "activate_nocfi_subscription",
      {
        p_payment_id: payment.id,
      }
    );

    if (activationError) throw activationError;

    return successResponse({
      message: "Payment verified successfully",
      subscription: "active",
    });

  } catch (error) {
    console.error("Verification error:", error);

    return errorResponse(
      "Payment verification failed",
      500
    );
  }
}