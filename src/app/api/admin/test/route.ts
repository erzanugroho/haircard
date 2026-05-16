import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storage, generateKey } from "@/lib/storage";
import { isAdminRequest } from "@/lib/admin-auth";
import IORedis from "ioredis";

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { test } = await request.json();
  const results: Record<string, { ok: boolean; message: string; ms: number }> = {};

  // Test Database
  if (test === "all" || test === "database") {
    const start = Date.now();
    try {
      const count = await prisma.order.count();
      results.database = { ok: true, message: `Connected. ${count} orders.`, ms: Date.now() - start };
    } catch (e: unknown) {
      results.database = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Redis
  if (test === "all" || test === "redis") {
    const start = Date.now();
    try {
      const redis = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: 1, connectTimeout: 5000 });
      await redis.ping();
      await redis.disconnect();
      results.redis = { ok: true, message: "PONG", ms: Date.now() - start };
    } catch (e: unknown) {
      results.redis = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test R2 Storage
  if (test === "all" || test === "storage") {
    const start = Date.now();
    try {
      const testKey = generateKey("test", "txt");
      await storage.upload(Buffer.from("test"), testKey, "text/plain");
      const buf = await storage.download(testKey);
      results.storage = { ok: buf.toString() === "test", message: `Upload+Download OK (key: ${testKey})`, ms: Date.now() - start };
    } catch (e: unknown) {
      results.storage = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Email (Resend API)
  if (test === "all" || test === "email") {
    const start = Date.now();
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || "FaceCard <noreply@facecard.click>", to: ["delivered@resend.dev"], subject: "Test", html: "<p>test</p>" }),
      });
      const data = await res.json();
      results.email = { ok: res.ok, message: res.ok ? `Resend OK (id: ${data.id})` : JSON.stringify(data), ms: Date.now() - start };
    } catch (e: unknown) {
      results.email = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Send Real Email
  if (test === "send_email") {
    const start = Date.now();
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || "FaceCard <noreply@facecard.click>", to: [process.env.TEST_EMAIL_TO || "delivered@resend.dev"], subject: "[FaceCard Test] Email OK", html: `<p>Email working at ${new Date().toISOString()}</p>` }),
      });
      const data = await res.json();
      results.send_email = { ok: res.ok, message: res.ok ? `Sent (id: ${data.id})` : JSON.stringify(data), ms: Date.now() - start };
    } catch (e: unknown) {
      results.send_email = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Gemini
  if (test === "all" || test === "gemini") {
    const start = Date.now();
    try {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
      const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });
      const result = await model.generateContent("Say OK");
      const text = result.response.text();
      results.gemini = { ok: text.length > 0, message: `Response: "${text.slice(0, 50)}"`, ms: Date.now() - start };
    } catch (e: unknown) {
      results.gemini = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Gemini Image Generation
  if (test === "all" || test === "gemini_image") {
    const start = Date.now();
    try {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
      const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-image-preview" });
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: "Generate a small 100x100 solid blue square image" }] }],
        generationConfig: { responseModalities: ["image", "text"] } as Record<string, unknown>,
      });
      const candidates = result.response.candidates;
      const hasImage = candidates?.[0]?.content?.parts?.some((p: unknown) => (p as { inlineData?: unknown }).inlineData);
      results.gemini_image = { ok: !!hasImage, message: hasImage ? "Image generated OK" : "No image in response", ms: Date.now() - start };
    } catch (e: unknown) {
      results.gemini_image = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Puppeteer/PDF
  if (test === "all" || test === "puppeteer") {
    const start = Date.now();
    try {
      const puppeteer = (await import("puppeteer")).default;
      const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"] });
      const page = await browser.newPage();
      await page.setContent("<h1>Test</h1>", { waitUntil: "domcontentloaded", timeout: 10000 });
      const pdf = await page.pdf({ format: "A4", timeout: 10000 });
      await browser.close();
      results.puppeteer = { ok: pdf.byteLength > 0, message: `PDF rendered (${(pdf.byteLength / 1024).toFixed(0)}KB)`, ms: Date.now() - start };
    } catch (e: unknown) {
      results.puppeteer = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  // Test Worker Queue Status
  if (test === "all" || test === "queue") {
    const start = Date.now();
    try {
      const { Queue } = await import("bullmq");
      const redis = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: null, connectTimeout: 5000 });
      const queue = new Queue("report-processing", { connection: redis });
      const [waiting, active, failed, completed] = await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getFailedCount(),
        queue.getCompletedCount(),
      ]);
      await queue.close();
      await redis.disconnect();
      results.queue = { ok: true, message: `Waiting: ${waiting}, Active: ${active}, Failed: ${failed}, Completed: ${completed}`, ms: Date.now() - start };
    } catch (e: unknown) {
      results.queue = { ok: false, message: (e as Error).message, ms: Date.now() - start };
    }
  }

  return NextResponse.json(results);
}
