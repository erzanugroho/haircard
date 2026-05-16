import puppeteer from "puppeteer";
import { generatePDFHtml, type PDFImages } from "./pdf-template";
import type { ReportData } from "./report-data";

async function optimizeImageDataUrl(src: string, maxWidth: number, quality: number): Promise<string> {
  const match = src.match(/^data:([^;]+);base64,(.+)$/);
  if (!match || match[1].includes("svg")) return src;

  try {
    const sharp = (await import("sharp")).default;
    const output = await sharp(Buffer.from(match[2], "base64"))
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${output.toString("base64")}`;
  } catch (error) {
    console.warn("[pdf] Image optimization skipped:", error instanceof Error ? error.message : error);
    return src;
  }
}

async function optimizePDFImages(images: PDFImages): Promise<PDFImages> {
  const optimizeArray = (items: string[] | undefined, maxWidth: number, quality: number) =>
    Promise.all((items || []).map((item) => optimizeImageDataUrl(item, maxWidth, quality)));

  return {
    userPhoto: await optimizeImageDataUrl(images.userPhoto, 900, 78),
    colorDraping: await optimizeArray(images.colorDraping, 560, 74),
    outfitMockups: await optimizeArray(images.outfitMockups, 620, 74),
    formalOutfitMockups: await optimizeArray(images.formalOutfitMockups, 620, 74),
    makeupLooks: await optimizeArray(images.makeupLooks, 620, 76),
    accessoryMockups: await optimizeArray(images.accessoryMockups, 520, 74),
    finishingMockups: await optimizeArray(images.finishingMockups, 520, 74),
  };
}

export async function renderPDF(report: ReportData, images: PDFImages): Promise<Buffer> {
  const optimizedImages = await optimizePDFImages(images);
  const html = generatePDFHtml(report, optimizedImages);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });

  try {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(180000);
    page.setDefaultTimeout(180000);

    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const resourceType = request.resourceType();
      const url = request.url();
      if (resourceType === "font" || url.includes("fonts.googleapis.com") || url.includes("fonts.gstatic.com")) {
        void request.abort();
        return;
      }
      void request.continue();
    });

    await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 180000 });
    await page.evaluate(async () => {
      const images = Array.from(document.images);
      await Promise.all(images.map((image) => {
        if (image.complete) return image.decode().catch(() => undefined);
        return new Promise<void>((resolve) => {
          image.onload = () => resolve();
          image.onerror = () => resolve();
        });
      }));
    });
    // Ensure all web fonts have finished loading before rendering to PDF.
    // Without this, glyphs outside the Latin subset (●, ★, ♥, ×) may not render.
    await page.evaluate(() => (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready);
    // Small extra buffer for images.
    await new Promise(r => setTimeout(r, 1000));

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      timeout: 180000,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
