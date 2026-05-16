import { Worker, Job } from "bullmq";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { analyzeSelfe } from "../lib/gemini";
import { generateAllPDFImages } from "../lib/image-gen";
import { renderPDF } from "../lib/pdf-renderer";
import { sendReportEmailWithPDF } from "../lib/email";
import { storage, generateKey, storageKeyFromUrl } from "../lib/storage";
import IORedis from "ioredis";
import crypto from "crypto";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export interface ReportJobData {
  orderId: string;
}

async function processReport(job: Job<ReportJobData>) {
  const { orderId } = job.data;

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "PROCESSING" },
  });

  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { upload: true, user: true },
  });

  if (!order.upload) throw new Error(`No upload for order ${orderId}`);

  // 1. Fetch image
  console.log(`[worker] ${orderId}: Fetching image...`);
  let imageBase64: string;
  let mimeType: string;

  if (order.upload.imageUrl.startsWith("data:")) {
    const match = order.upload.imageUrl.match(/^data:(.+?);base64,(.+)$/);
    if (!match) throw new Error("Invalid data URL");
    mimeType = match[1];
    imageBase64 = match[2];
  } else {
    const key = storageKeyFromUrl(order.upload.imageUrl);
    console.log(`[worker] ${orderId}: Downloading from storage, key: ${key}`);
    const buf = await storage.download(key);
    console.log(`[worker] ${orderId}: Downloaded ${buf.length} bytes`);
    mimeType = order.upload.mimeType;
    imageBase64 = buf.toString("base64");
  }

  // 2. AI Analysis - compress image if too large
  const imageSizeKB = imageBase64.length * 0.75 / 1024;
  if (imageSizeKB > 4000) {
    // Resize large images to max 1500px width
    const sharp = (await import("sharp")).default;
    const inputBuf = Buffer.from(imageBase64, "base64");
    const resized = await sharp(inputBuf).resize(1500, null, { withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer();
    imageBase64 = resized.toString("base64");
    mimeType = "image/jpeg";
  }
  console.log(`[worker] ${orderId}: Running Gemini analysis... (image: ${mimeType}, size: ${(imageBase64.length * 0.75 / 1024).toFixed(0)}KB)`);
  await job.updateProgress(10);
  const quizAnswers = order.quizAnswers as Record<string, unknown> | null;
  const hijab = quizAnswers?.hijab === "hijab";
  const reportData = await analyzeSelfe(imageBase64, mimeType, order.user.fullName, {
    quizAnswers: quizAnswers || undefined,
    gender: (quizAnswers?.gender as string) || undefined,
    hijab,
  });

  // 3. Generate images (this takes the longest — ~5-15 min)
  console.log(`[worker] ${orderId}: Generating images...`);
  await job.updateProgress(30);
  let pdfImages;
  try {
    pdfImages = await generateAllPDFImages(imageBase64, mimeType, reportData, { hijab });
  } catch (e) {
    console.error(`[worker] ${orderId}: Image gen failed, proceeding without images:`, e);
    pdfImages = { userPhoto: `data:${mimeType};base64,${imageBase64}`, colorDraping: [], makeupLooks: [], outfitMockups: [], formalOutfitMockups: [] };
  }

  // 4. Render PDF
  console.log(`[worker] ${orderId}: Rendering PDF...`);
  await job.updateProgress(80);
  const pdfBuffer = await renderPDF(reportData, pdfImages);

  // 4b. Store PDF
  const pdfKey = generateKey("reports", "pdf");
  await storage.upload(pdfBuffer, pdfKey, "application/pdf");
  const pdfUrl = storage.getUrl(pdfKey);

  // 5. Save report to DB (upsert to handle retries)
  const accessToken = crypto.randomBytes(32).toString("hex");
  const report = await prisma.report.upsert({
    where: { orderId },
    update: {
      reportJson: JSON.parse(JSON.stringify(reportData)),
      pdfUrl,
    },
    create: {
      orderId,
      reportJson: JSON.parse(JSON.stringify(reportData)),
      accessToken,
      pdfUrl,
    },
  });

  if (reportData.product_recommendations?.length) {
    await prisma.recommendation.createMany({
      data: reportData.product_recommendations.map((rec) => ({
        reportId: report.id,
        category: rec.category,
        productName: rec.product_name,
        reasonFit: rec.reason_fit,
        priceText: rec.price_text,
        purchaseUrl: rec.purchase_url,
      })),
    });
  }

  // Also save finishing_pieces categories as recommendations for tracking
  if (reportData.finishing_pieces?.categories?.length) {
    await prisma.recommendation.createMany({
      data: reportData.finishing_pieces.categories.map((cat) => ({
        reportId: report.id,
        category: cat.name,
        productName: cat.subtitle,
        reasonFit: cat.recommendations.join("; "),
        priceText: "",
        purchaseUrl: "",
      })),
    });
  }

  await prisma.order.update({ where: { id: orderId }, data: { status: "COMPLETED" } });

  // 6. Send email with PDF attachment
  console.log(`[worker] ${orderId}: Sending email...`);
  await job.updateProgress(90);
  const reportUrl = `${process.env.APP_BASE_URL}/report?token=${accessToken}`;

  await sendReportEmailWithPDF({
    to: order.user.email,
    userName: order.user.fullName,
    reportUrl,
    reportData,
    pdfBuffer,
  });

  await prisma.order.update({ where: { id: orderId }, data: { status: "EMAIL_SENT" } });
  await job.updateProgress(100);

  console.log(`[worker] ${orderId}: Done! PDF size: ${(pdfBuffer.length / 1024).toFixed(0)}KB`);
  return { reportId: report.id, accessToken };
}

const worker = new Worker<ReportJobData>("report-processing", processReport, {
  connection,
  concurrency: 2,
  lockDuration: 1800000, // 30 min lock
  settings: {
    backoffStrategy: (attemptsMade: number) => Math.min(attemptsMade * 30000, 300000), // 30s, 60s, 90s... max 5min
  },
});

// Default job options for the queue
export const REPORT_JOB_OPTS = {
  attempts: 3,
  backoff: { type: "custom" as const },
  removeOnComplete: 100,
  removeOnFail: 200,
};

worker.on("completed", (job) => {
  console.log(`[worker] Job ${job.id} completed for order ${job.data.orderId}`);
});

worker.on("failed", async (job, err) => {
  console.error(`[worker] Job ${job?.id} failed:`, err.message);
  if (job) {
    await prisma.order.update({
      where: { id: job.data.orderId },
      data: { status: "FAILED" },
    }).catch(() => {});
  }
});

console.log("[worker] Report processing worker started (with image gen + PDF)");
