import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReportEmailWithPDF } from "@/lib/email";
import { storage, storageKeyFromUrl } from "@/lib/storage";
import { isAdminRequest } from "@/lib/admin-auth";
import type { ReportData } from "@/lib/report-data";

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await request.json();
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: true, report: true },
  });

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!order.report?.pdfUrl) return NextResponse.json({ error: "Report not generated yet" }, { status: 400 });

  const pdfBuffer = await storage.download(storageKeyFromUrl(order.report.pdfUrl));

  const reportUrl = `${process.env.APP_BASE_URL}/report?token=${order.report.accessToken}`;

  await sendReportEmailWithPDF({
    to: order.user.email,
    userName: order.user.fullName,
    reportUrl,
    reportData: order.report.reportJson as unknown as ReportData,
    pdfBuffer,
  });

  return NextResponse.json({ success: true, message: `Email resent to ${order.user.email}` });
}
