import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth";
import { getSubscription } from "@/lib/billing/subscription";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const subscription = await getSubscription(user.id);

    if (!subscription) {
      return NextResponse.json({
        success: true,
        data: {
          status: "pending",
          amount: 750,
          currency: "NGN",
          message: "No subscription found",
        },
      });
    }

    const now = new Date();

    let status = subscription.status;

    if (
      subscription.billing_end &&
      new Date(subscription.billing_end) < now
    ) {
      const graceEnd = subscription.grace_period_end
        ? new Date(subscription.grace_period_end)
        : null;

      status =
        graceEnd && graceEnd >= now
          ? "grace_period"
          : "expired";
    }

    return NextResponse.json({
      success: true,
      data: {
        ...subscription,
        status,
      },
    });
  } catch (error) {
    console.error("Subscription API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve subscription" },
      { status: 500 }
    );
  }
}
