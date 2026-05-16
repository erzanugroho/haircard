import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length < 16) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const report = await prisma.report.findUnique({
    where: { accessToken: token },
    include: { recommendations: true, order: { include: { user: true } } },
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: {
      report: report.reportJson,
      recommendations: report.recommendations.map((r) => ({
        category: r.category,
        product_name: r.productName,
        reason_fit: r.reasonFit,
        price_text: r.priceText,
        purchase_url: r.purchaseUrl,
      })),
      user_name: report.order.user.fullName,
      created_at: report.createdAt,
    },
  });
}
