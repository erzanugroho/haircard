import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storage, storageKeyFromUrl } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length < 16) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const report = await prisma.report.findUnique({
    where: { accessToken: token },
    select: { pdfUrl: true, order: { select: { user: { select: { fullName: true } } } } },
  });

  if (!report?.pdfUrl) {
    return NextResponse.json({ error: "PDF not found" }, { status: 404 });
  }

  const buffer = await storage.download(storageKeyFromUrl(report.pdfUrl));
  const fileName = `facecard-report-${report.order.user.fullName.toLowerCase().replace(/\s+/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
