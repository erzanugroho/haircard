import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storage, generateKey } from "@/lib/storage";
import { rateLimit } from "@/lib/rate-limit";
import type { Prisma } from "@/generated/prisma/client";
import crypto from "crypto";

const limiter = rateLimit({ limit: 10, windowMs: 60_000 });

const PACKAGES: Record<string, { amount: number; label: string }> = {
  premium: { amount: 100, label: "Premium Report" },
};

export async function POST(request: NextRequest) {
  const limited = limiter(request);
  if (limited) return limited;

  try {
    const formData = await request.formData();
    const fullName = formData.get("full_name") as string;
    const email = formData.get("email") as string;
    const packageName = formData.get("package_name") as string;
    const selfie = formData.get("selfie") as File | null;
    const quizAnswersRaw = formData.get("quiz_answers") as string | null;
    let quizAnswers: Prisma.InputJsonObject | undefined;
    if (quizAnswersRaw) {
      try {
        const parsed = JSON.parse(quizAnswersRaw) as unknown;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return NextResponse.json({ error: "Invalid quiz answers" }, { status: 400 });
        }
        quizAnswers = parsed as Prisma.InputJsonObject;
      } catch {
        return NextResponse.json({ error: "Invalid quiz answers" }, { status: 400 });
      }
    }

    if (!fullName || !email || !packageName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const pkg = PACKAGES[packageName];
    if (!pkg) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 });
    }

    if (!selfie || !selfie.type.startsWith("image/")) {
      return NextResponse.json({ error: "Valid image required" }, { status: 400 });
    }

    if (selfie.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 10MB" }, { status: 400 });
    }

    // Create user (upsert by email)
    const user = await prisma.user.upsert({
      where: { email },
      update: { fullName },
      create: { fullName, email },
    });

    const externalId = `FC-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const statusToken = crypto.randomBytes(24).toString("hex");

    // Create order
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        packageName,
        amount: pkg.amount,
        currency: "IDR",
        status: "CREATED",
        xenditExternalId: externalId,
        statusToken,
        quizAnswers,
      },
    });

    // Upload image to storage (R2 or local fallback)
    const imageBuffer = Buffer.from(await selfie.arrayBuffer());
    const ext = selfie.type.split("/")[1] || "jpg";
    const imageKey = generateKey("uploads", ext);
    await storage.upload(imageBuffer, imageKey, selfie.type);
    const imageUrl = storage.getUrl(imageKey);

    await prisma.upload.create({
      data: {
        orderId: order.id,
        imageUrl,
        mimeType: selfie.type,
      },
    });

    // Create Xendit invoice
    const xenditResponse = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(process.env.XENDIT_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        external_id: externalId,
        amount: pkg.amount,
        currency: "IDR",
        description: `${pkg.label} - ${fullName}`,
        customer: { given_names: fullName, email },
        success_redirect_url: `${process.env.APP_BASE_URL}/thank-you?order=${order.id}&status=${statusToken}`,
        failure_redirect_url: `${process.env.APP_BASE_URL}?payment=failed`,
      }),
    });

    if (!xenditResponse.ok) {
      const err = await xenditResponse.text();
      console.error("Xendit error:", err);
      return NextResponse.json({ error: "Payment creation failed" }, { status: 502 });
    }

    const invoice = await xenditResponse.json();

    // Update order with invoice ID
    await prisma.order.update({
      where: { id: order.id },
      data: {
        xenditInvoiceId: invoice.id,
        status: "PAYMENT_PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        order_id: order.id,
        checkout_url: invoice.invoice_url,
        status: "PAYMENT_PENDING",
      },
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
