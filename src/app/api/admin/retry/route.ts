import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportQueue } from "@/lib/queue";
import { isAdminRequest } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "PAID" },
  });

  await reportQueue.add("retry-report", { orderId }, {
    attempts: 3,
    backoff: { type: "exponential", delay: 30000 },
  });

  return NextResponse.json({ success: true, message: `Job re-queued for order ${orderId}` });
}
