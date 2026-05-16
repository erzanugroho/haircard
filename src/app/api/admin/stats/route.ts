import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, revenue, failed, recent] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { amount: true }, where: { status: { in: ["PAID", "PROCESSING", "COMPLETED", "EMAIL_SENT"] } } }),
    prisma.order.findMany({ where: { status: "FAILED" }, orderBy: { updatedAt: "desc" }, take: 20, include: { user: { select: { email: true, fullName: true } } } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { user: { select: { email: true, fullName: true } } } }),
  ]);

  return NextResponse.json({
    totalOrders: orders,
    totalRevenue: revenue._sum.amount || 0,
    failedOrders: failed,
    recentOrders: recent,
  });
}
