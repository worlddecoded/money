import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { flutterwaveRequest } from "@/lib/flutterwave/client";
import type {
  FlutterwaveVerificationResponse,
} from "@/lib/flutterwave/types";

export const dynamic = "force-dynamic";

function verifyWebhookHash(received: string | null) {
  const secret = process.env.FLW_SECRET_HASH;

  if (!secret || !received) return false;

  const a = Buffer.from(received);
  const b = Buffer.from(secret);

  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  try {
    const receivedHash = request.headers.get("verif-hash");

    if (!verifyWebhookHash(receivedHash)) {
      return NextResponse.json(
        { message: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const transactionId = Number(body?.data?.id);

    if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
      return NextResponse.json(
        { message: "Invalid transaction" },
        { status: 400 }
      );
    }

    // Never trust the webhook payment details alone.
    // Retrieve the transaction directly from Flutterwave.
    const result =
      await flutterwaveRequest<FlutterwaveVerificationResponse>(
        `/transactions/${transactionId}/verify`,
        { method: "GET" }
      );

    const transaction = result.data;

    if (
      transaction.status !== "successful" ||
      transaction.currency !== "NGN"
    ) {
      return NextResponse.json({ received: true });
    }

    const { data: payment, error } = await supabaseAdmin
      .from("payments")
      .select("*")
      .eq("reference", transaction.tx_ref)
      .eq("provider", "flutterwave")
      .maybeSingle();

    if (error) throw error;

    if (!payment) {
      return NextResponse.json(
        { message: "Payment record not found" },
        { status: 404 }
      );
    }

    if (
      Number(transaction.amount) < Number(payment.amount) ||
      transaction.currency !== payment.currency
    ) {
      return NextResponse.json(
        { message: "Payment details do not match" },
        { status: 400 }
      );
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
      { p_payment_id: payment.id }
    );

    if (activationError) throw activationError;

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Flutterwave webhook error:", error);

    return NextResponse.json(
      { message: "Webhook processing failed" },
      { status: 500 }
    );
  }
}