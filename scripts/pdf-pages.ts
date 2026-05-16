import puppeteer from "puppeteer";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

type PdfPageCountWindow = Window & {
  _done?: boolean;
  _pageCount?: number;
  _error?: string;
};

export async function extractPdfPages(pdfPath: string, outDir: string, opts: { scale?: number } = {}) {
  const scale = opts.scale ?? 1.5;
  await mkdir(outDir, { recursive: true });

  const pdfBuffer = await readFile(pdfPath);
  const base64 = pdfBuffer.toString("base64");
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: scale });
    await page.setContent(renderPdfJsPage(base64, scale), { waitUntil: "networkidle0", timeout: 90_000 });
    await page.waitForFunction(() => (window as PdfPageCountWindow)._done === true, { timeout: 60_000 });

    const pageCount = await page.evaluate(() => (window as PdfPageCountWindow)._pageCount ?? 0);
    for (let i = 1; i <= pageCount; i++) {
      const canvas = await page.$(`#page-${i}`);
      if (!canvas) continue;
      const shot = await canvas.screenshot({ type: "png" });
      const out = join(outDir, `page-${String(i).padStart(2, "0")}.png`);
      await writeFile(out, Buffer.from(shot));
      console.log(`wrote ${out}`);
    }
    return pageCount;
  } finally {
    await browser.close();
  }
}

function renderPdfJsPage(base64: string, scale: number): string {
  return `<!DOCTYPE html><html><body style="margin:0;background:white;">
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script>
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
async function render() {
  try {
    const data = atob("${base64}");
    const arr = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) arr[i] = data.charCodeAt(i);
    const pdf = await pdfjsLib.getDocument(arr).promise;
    window._pageCount = pdf.numPages;
    for (let i = 1; i <= pdf.numPages; i++) {
      const pg = await pdf.getPage(i);
      const vp = pg.getViewport({ scale: ${scale} });
      const canvas = document.createElement("canvas");
      canvas.width = vp.width;
      canvas.height = vp.height;
      canvas.id = "page-" + i;
      canvas.style.display = "block";
      document.body.appendChild(canvas);
      await pg.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    }
    window._done = true;
  } catch (error) {
    window._error = error instanceof Error ? error.message : String(error);
    throw error;
  }
}
render();
</script></body></html>`;
}
