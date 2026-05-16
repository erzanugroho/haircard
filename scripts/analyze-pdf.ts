import { extractPdfPages } from "./pdf-pages";

async function main() {
  const pdfPath = process.argv[2];
  const outDir = process.argv[3] || "./pdf-analysis";

  if (!pdfPath) {
    console.error("Usage: tsx scripts/analyze-pdf.ts <pdf-path> [out-dir]");
    process.exit(1);
  }

  const pages = await extractPdfPages(pdfPath, outDir, { scale: 1.5 });
  console.log(`Total ${pages} pages`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
