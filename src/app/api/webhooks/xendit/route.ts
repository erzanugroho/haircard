import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportQueue } from "@/lib/queue";
import { sendPaymentReceivedEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    // Verify callback token
    const callbackToken = request.headers.get("x-callback-token");
    if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json();
    const payloadHash = crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");

    // Idempotency check
    const existing = await prisma.webhookLog.findFirst({ where: { provider: "xendit", payloadHash } });
    if (existing) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    // Log webhook
    try {
      await prisma.webhookLog.create({
        data: {
          provider: "xendit",
          eventType: payload.status || "unknown",
          externalEventId: payload.id,
          payloadHash,
          payloadJson: payload,
        },
      });
    } catch (error: unknown) {
      if (typeof error === "object" && error && "code" in error && error.code === "P2002") {
        return NextResponse.json({ received: true, duplicate: true });
      }
      throw error;
    }

    // Only process paid invoices
    if (payload.status !== "PAID" && payload.status !== "SETTLED") {
      return NextResponse.json({ received: true });
    }

    const externalId = payload.external_id;
    if (!externalId) {
      return NextResponse.json({ error: "Missing external_id" }, { status: 400 });
    }

    // Find and update order
    const order = await prisma.order.findUnique({
      where: { xenditExternalId: externalId },
      include: { user: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Skip if already processed
    if (["PAID", "PROCESSING", "COMPLETED", "EMAIL_SENT"].includes(order.status)) {
      return NextResponse.json({ received: true, already_processed: true });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { status: "PAID", paidAt: new Date(payload.paid_at || Date.now()) },
    });

    // Enqueue report generation job
    await reportQueue.add("generate-report", { orderId: order.id }, {
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
    });

    const appBaseUrl = process.env.APP_BASE_URL?.replace(/\/+$/, "");
    if (appBaseUrl && order.statusToken) {
      const trackingUrl = `${appBaseUrl}/thank-you?order=${encodeURIComponent(order.id)}&status=${encodeURIComponent(order.statusToken)}`;
      await sendPaymentReceivedEmail({
        to: order.user.email,
        userName: order.user.fullName,
        orderId: order.id,
        trackingUrl,
        amount: order.amount,
        currency: order.currency,
      }).catch((error) => {
        console.error("Payment received email error:", error);
      });
    } else {
      console.warn("Skipping payment received email: APP_BASE_URL or order status token is missing");
    }

    return NextResponse.json({ received: true, order_id: order.id });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
