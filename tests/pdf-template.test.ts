import { describe, expect, it } from "vitest";
import { generatePDFHtml, type PDFImages } from "@/lib/pdf-template";
import { mockReport, type ReportData } from "@/lib/report-data";

const svgImage = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#ddd"/></svg>').toString("base64")}`;

function images(): PDFImages {
  return {
    userPhoto: svgImage,
    colorDraping: Array.from({ length: 10 }, () => svgImage),
    outfitMockups: Array.from({ length: 6 }, () => svgImage),
    formalOutfitMockups: Array.from({ length: 6 }, () => svgImage),
    makeupLooks: Array.from({ length: 3 }, () => svgImage),
    accessoryMockups: Array.from({ length: 12 }, () => svgImage),
  };
}

function noHijabReport(): ReportData {
  const report = structuredClone(mockReport) as ReportData;
  report.hijab_styling = {
    relevant: false,
    principles: [],
    near_face_colors: [],
    safe_colors: [],
    avoid_colors: [],
    good_examples: [],
    avoid_examples: [],
    summary: "",
  };
  report.shopping_list.hijab_items = [];
  return report;
}

describe("PDF template", () => {
  it("renders hair-specific copy when the quiz says the user does not wear hijab", () => {
    const html = generatePDFHtml(noHijabReport(), images());

    expect(html).toContain("Hair Styling");
    expect(html).toContain("Hair Direction untuk Wajahmu");
    expect(html).toContain("Hair Clip / Headband");
    expect(html).toContain("Grooming &amp; Hair Styling");
    expect(html).not.toContain("10 Gaya Hijab");
    expect(html).not.toContain("Hijab Pin / Brooch");
    expect(html).not.toContain("Grooming &amp; Hijab Styling");
  });
});
