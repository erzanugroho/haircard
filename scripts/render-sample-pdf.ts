/**
 * Render the PDF using the real pipeline and convert each page to PNG for
 * visual inspection.
 *
 * Usage: npx tsx scripts/render-sample-pdf.ts
 * Outputs: preview.pdf + pdf-analysis-after/page-XX.png
 */
import { mockReport } from "../src/lib/report-data";
import { renderPDF } from "../src/lib/pdf-renderer";
import { extractPdfPages } from "./pdf-pages";
import { writeFile } from "node:fs/promises";

const makePhoto = (hue: number) =>
  "data:image/svg+xml;base64," +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560">
  <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="hsl(${hue}, 30%, 78%)"/>
    <stop offset="100%" stop-color="hsl(${hue}, 25%, 65%)"/>
  </linearGradient></defs>
  <rect fill="url(#g)" width="420" height="560"/>
  <circle cx="210" cy="190" r="76" fill="hsla(${hue}, 20%, 55%, 0.5)"/>
  <path d="M 90 420 Q 210 295 330 420 L 330 560 L 90 560 Z" fill="hsla(${hue}, 20%, 55%, 0.5)"/>
</svg>`,
  ).toString("base64");

const images = {
  userPhoto: makePhoto(30),
  colorDraping: [
    makePhoto(220), makePhoto(340), makePhoto(120), makePhoto(280), makePhoto(10),
    makePhoto(200), makePhoto(40), makePhoto(35), makePhoto(50), makePhoto(60),
  ],
  outfitMockups: [
    makePhoto(30), makePhoto(45), makePhoto(280),
    makePhoto(120), makePhoto(20), makePhoto(60),
  ],
  formalOutfitMockups: [
    makePhoto(260), makePhoto(140), makePhoto(200),
    makePhoto(320), makePhoto(180), makePhoto(100),
  ],
  makeupLooks: [makePhoto(30), makePhoto(25), makePhoto(340)],
};

async function main() {
  const testReport = {
    ...mockReport,
    current_score: 6.8,
    potential_score: 91,
  };

  console.log(`[preview] current_score (input): ${testReport.current_score}`);
  console.log(`[preview] potential_score (input): ${testReport.potential_score}`);

  console.log("[preview] rendering PDF via renderPDF()...");
  const pdfBuffer = await renderPDF(testReport, images);
  await writeFile("./preview.pdf", pdfBuffer);
  console.log(`[preview] wrote ./preview.pdf (${(pdfBuffer.length / 1024).toFixed(0)}KB)`);

  console.log("[preview] converting to PNG pages...");
  const pageCount = await extractPdfPages("./preview.pdf", "./pdf-analysis-after", { scale: 1.2 });
  console.log(`[preview] done - ${pageCount} pages rendered`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
