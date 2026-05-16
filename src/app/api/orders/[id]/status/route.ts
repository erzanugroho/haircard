import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get("token");

  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      statusToken: true,
      user: { select: { email: true } },
      report: { select: { accessToken: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!order.statusToken || token !== order.statusToken) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    status: order.status,
    email: order.user.email,
    reportToken: order.report?.accessToken || null,
  });
}
