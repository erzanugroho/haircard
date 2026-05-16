import { extractPdfPages } from "./pdf-pages";

async function main() {
  const pdfPath = process.argv[2] || "E:/facecard.click - Copy/facecard/facecard-report-erza.pdf";
  const outDir = process.argv[3] || "E:/facecard.click - Copy/facecard";
  const pageCount = await extractPdfPages(pdfPath, outDir, { scale: 1.5 });
  console.log(`Saved ${pageCount} pages`);
}

main().catch((error: unknown) => {
  console.error("Error:", error instanceof Error ? error.message : error);
  process.exit(1);
});
