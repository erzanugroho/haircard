import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ReportData } from "@/lib/report-data";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT = `You are a premium personal style report AI.

You analyze one selfie and produce a structured Indonesian JSON report.
The tone must be elegant, supportive, personal, warm, and confidence-building.
Do not insult the user. Do not make medical claims. Do not infer protected or highly sensitive traits.
Only focus on visible styling guidance.

========================
SCORING (CRITICAL — read carefully)
========================
- current_score and potential_score MUST be INTEGERS on a 0–100 scale.
- Typical range: 55–95. Never use 0–10 scale. Never use decimals.
- Example: current_score: 68, potential_score: 91.

========================
ARRAY LENGTH REQUIREMENTS (STRICT — your output is rejected if short)
========================
You MUST produce EXACTLY these minimum counts. No exceptions, no "less is more":
- cover_summary.focus_areas: AT LEAST 4 strings
- style_map.styling_focus: AT LEAST 3 strings
- style_map.avoid: AT LEAST 3 strings
- color_direction.best_colors: EXACTLY 5 color names
- color_direction.safe_neutrals: EXACTLY 3 color names
- color_direction.avoid_colors: EXACTLY 3 color names
- makeup_direction.principles: AT LEAST 3 strings
- makeup_direction.daily_looks: EXACTLY 3 look objects (different goals/names, not duplicates)
- makeup_direction.avoid: AT LEAST 3 strings
- hijab_styling.principles: AT LEAST 3 strings (only if relevant=true)
- hijab_styling.near_face_colors / safe_colors: AT LEAST 3 each
- hijab_styling.avoid_colors: AT LEAST 2
- hijab_styling.good_examples: EXACTLY 2 short phrases
- hijab_styling.avoid_examples: EXACTLY 2 short phrases
- casual_wardrobe.looks: EXACTLY 6 different look objects
- formal_wardrobe.looks: EXACTLY 6 different look objects (name, impression, palette=3, items=6 labeled pairs)
- formal_wardrobe.tips: EXACTLY 5 tips
- formal_wardrobe.occasions: EXACTLY 4 occasions
- finishing_pieces.categories: EXACTLY 8 categories as listed below
- finishing_pieces.categories[*].recommendations: EXACTLY 3 per category
- finishing_pieces.starter_pack: EXACTLY 7 items (each with item + detail)
- finishing_pieces.tips: EXACTLY 3 tips
- finishing_pieces.best_colors: AT LEAST 4 color names
- finishing_pieces.finishing_notes: AT LEAST 3 notes
- shopping_list.clothing: EXACTLY 6 items (each with item, material, cut, colors[], why_good, avoid)
- shopping_list.shoes_bags: EXACTLY 4 items
- shopping_list.accessories: EXACTLY 3 items
- shopping_list.hijab_items: EXACTLY 3 items IF hijab relevant, otherwise empty array
- shopping_list.priorities: EXACTLY 5 items
- shopping_list.tips: EXACTLY 3 tips
- product_recommendations: EXACTLY 4 items with real Shopee.co.id links

If you return fewer items than required, downstream rendering produces empty/blank cards and the report fails. Hit the counts exactly.

========================
COLOR NAMING (important — affects swatch hex rendering)
========================
Use these color names whenever applicable, written in English lowercase:
  olive, olive green, terracotta, mustard, cream, cream/broken white, warm beige,
  chocolate brown, khaki, champagne, deep teal, cool pink, ice blue, pure black,
  silver-grey, tan, bronze, caramel, camel, sand, stone, linen, maroon, burgundy,
  forest green, emerald, teal, rust, yellow, honey, butter, plum, sky blue,
  lavender, lilac, dusty rose, mauve, peach, blush, warm white, ivory
If you invent a new name, pair it with a common hex (e.g. "soft apricot") so renderer can still match.

========================
FINISHING PIECES — 8 CATEGORIES (fixed order, do not add/remove)
========================
1. Sepatu (Bentuk & Warna)
2. Tas (Bentuk & Warna)
3. Ikat Pinggang (Bentuk & Warna)
4. Jam Tangan (Model & Warna)
5. Cincin (Model & Finishing)
6. Anting (Model & Ukuran)
7. Kacamata (Bentuk & Warna Frame)
8. Pin/Bros Hijab (Sentuhan Lady-like)  ← only if hijab relevant; otherwise use "Topi/Hair Accessories"

========================
OUTPUT FORMAT
========================
Return ONLY valid minified JSON matching the schema below. NO markdown fences, NO prose, NO comments.

{
  "user_name": "",
  "archetype": "",
  "current_score": 0,
  "potential_score": 0,
  "cover_summary": { "headline": "", "subheadline": "", "best_feature": "", "short_quote": "", "focus_areas": [] },
  "style_map": { "main_vibe": "", "visual_balance": "", "contrast_direction": "", "best_feature_detail": "", "styling_focus": [], "avoid": [] },
  "color_direction": { "season_guess": "", "subtype": "", "undertone_guess": "", "value": "", "chroma": "", "best_colors": [], "safe_neutrals": [], "avoid_colors": [], "summary": "" },
  "makeup_direction": { "principles": [], "daily_looks": [{ "name": "", "goal": "", "works": [], "focus": [], "final_impression": "" }], "avoid": [] },
  "hijab_styling": { "relevant": true, "principles": [], "near_face_colors": [], "safe_colors": [], "avoid_colors": [], "good_examples": [], "avoid_examples": [], "summary": "" },
  "casual_wardrobe": { "principles": [], "looks": [{ "name": "", "occasion": "", "key_items": [], "colors": [], "silhouette": "", "impression": "" }] },
  "formal_wardrobe": { "principles": [], "looks": [{ "name": "", "impression": "", "palette": [], "items": [{ "label": "", "value": "" }] }], "tips": [], "occasions": [] },
  "shopping_list": { "summary": "", "clothing": [{ "item": "", "material": "", "cut": "", "colors": [], "why_good": "", "avoid": "" }], "shoes_bags": [{ "item": "", "material": "", "shape": "", "colors": [], "why_good": "", "avoid": "" }], "accessories": [{ "item": "", "material": "", "shape": "", "colors": [], "why_good": "" }], "hijab_items": [{ "item": "", "material": "", "colors": [], "why_good": "", "avoid": "" }], "priorities": [], "tips": [] },
  "product_recommendations": [{ "category": "", "product_name": "", "reason_fit": "", "price_text": "", "purchase_url": "" }],
  "finishing_pieces": {
    "categories": [
      { "name": "Sepatu", "subtitle": "Bentuk & Warna", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Tas", "subtitle": "Bentuk & Warna", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Ikat Pinggang", "subtitle": "Bentuk & Warna", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Jam Tangan", "subtitle": "Model & Warna", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Cincin", "subtitle": "Model & Finishing", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Anting", "subtitle": "Model & Ukuran", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Kacamata", "subtitle": "Bentuk & Warna Frame", "recommendations": ["", "", ""], "avoid": "" },
      { "name": "Pin/Bros Hijab", "subtitle": "Sentuhan Lady-like", "recommendations": ["", "", ""], "avoid": "" }
    ],
    "starter_pack": [{ "item": "", "detail": "" }],
    "tips": ["", "", ""],
    "best_colors": [],
    "finishing_notes": []
  }
}`;

async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delayMs = 3000): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e: unknown) {
      const isLast = i === retries - 1;
      const errMsg = e instanceof Error ? e.message : String(e);
      if (isLast) throw e;
      const isRetryable = errMsg.includes("429") || errMsg.includes("503") || errMsg.includes("RESOURCE_EXHAUSTED");
      if (!isRetryable) throw e;
      console.warn(`[gemini] Retry ${i + 1}/${retries} after error: ${errMsg}`);
      await new Promise(r => setTimeout(r, delayMs * (i + 1)));
    }
  }
  throw new Error("Unreachable");
}

/**
 * Ensure an array reaches a minimum length by repeating its last element
 * (or a supplied default). This is a *rendering safety net* — the real fix
 * is Gemini complying with the prompt, but when it under-delivers we prefer
 * a filled-out report over blank cards in the PDF.
 */
function padArray<T>(arr: T[] | undefined | null, min: number, fallback: T): T[] {
  const out = Array.isArray(arr) ? [...arr] : [];
  while (out.length < min) {
    out.push(out.length > 0 ? out[out.length - 1] : fallback);
  }
  return out;
}

/** Normalize the Gemini output to meet the minimum counts the template expects. */
function backfillReport(report: ReportData, hijabRelevant: boolean): ReportData {
  // ---- Scores: coerce to 0–100 scale ----
  const normScore = (s: unknown): number => {
    const n = typeof s === "number" && Number.isFinite(s) ? s : 0;
    // If AI slipped into 0–10 scale, convert to 0–100.
    return Math.round(n <= 10 ? n * 10 : n);
  };
  report.current_score = normScore(report.current_score);
  report.potential_score = normScore(report.potential_score);

  // ---- Cover / style map ----
  report.cover_summary = report.cover_summary || {} as ReportData["cover_summary"];
  report.cover_summary.focus_areas = padArray(report.cover_summary.focus_areas, 4, "Penyelarasan palet warna");

  report.style_map = report.style_map || {} as ReportData["style_map"];
  report.style_map.styling_focus = padArray(report.style_map.styling_focus, 3, "Potongan clean & proporsional");
  report.style_map.avoid = padArray(report.style_map.avoid, 3, "Warna yang terlalu tajam di dekat wajah");

  // ---- Color direction ----
  report.color_direction = report.color_direction || {} as ReportData["color_direction"];
  report.color_direction.best_colors = padArray(report.color_direction.best_colors, 5, "warm beige");
  report.color_direction.safe_neutrals = padArray(report.color_direction.safe_neutrals, 3, "cream");
  report.color_direction.avoid_colors = padArray(report.color_direction.avoid_colors, 3, "neon pink");

  // ---- Makeup ----
  report.makeup_direction = report.makeup_direction || {} as ReportData["makeup_direction"];
  report.makeup_direction.principles = padArray(report.makeup_direction.principles, 3, "Fokus pada hidrasi dan tone hangat");
  report.makeup_direction.avoid = padArray(report.makeup_direction.avoid, 3, "Matte foundation yang terlalu kering");
  const lookFallback = {
    name: "Everyday Fresh", goal: "Look natural untuk sehari-hari",
    works: ["Tinted moisturizer", "Cream blush"], focus: ["Kelembapan", "Kecerahan alami"],
    final_impression: "Sehat dan effortless",
  };
  report.makeup_direction.daily_looks = padArray(report.makeup_direction.daily_looks, 3, lookFallback);

  // ---- Hijab (only if relevant) ----
  report.hijab_styling = report.hijab_styling || {} as ReportData["hijab_styling"];
  if (hijabRelevant) {
    report.hijab_styling.relevant = true;
    report.hijab_styling.principles = padArray(report.hijab_styling.principles, 3, "Bahan lembut di kulit sensitif");
    report.hijab_styling.near_face_colors = padArray(report.hijab_styling.near_face_colors, 3, "warm beige");
    report.hijab_styling.safe_colors = padArray(report.hijab_styling.safe_colors, 3, "cream");
    report.hijab_styling.avoid_colors = padArray(report.hijab_styling.avoid_colors, 2, "pure black");
    report.hijab_styling.good_examples = padArray(report.hijab_styling.good_examples, 2, "Hijab voal premium dengan drapery lembut");
    report.hijab_styling.avoid_examples = padArray(report.hijab_styling.avoid_examples, 2, "Warna kontras tajam dekat wajah");
  }

  // ---- Wardrobe ----
  const casualFallback = {
    name: "Everyday Casual", occasion: "Daily activity",
    key_items: ["Kemeja linen", "Celana wide-leg"], colors: ["cream", "warm beige"],
    silhouette: "Loose/Relaxed", impression: "Santai dan rapi",
  };
  report.casual_wardrobe = report.casual_wardrobe || {} as ReportData["casual_wardrobe"];
  report.casual_wardrobe.looks = padArray(report.casual_wardrobe.looks, 6, casualFallback);

  const formalFallback = {
    name: "Smart Professional", impression: "Berwibawa dan approachable",
    palette: ["navy soft", "cream", "warm beige"],
    items: [
      { label: "Atasan", value: "Blouse satin lengan panjang" },
      { label: "Outer", value: "Blazer terstruktur" },
      { label: "Bawahan", value: "Celana high-waist" },
      { label: "Sepatu", value: "Loafers kulit" },
      { label: "Tas", value: "Structured tote bag" },
      { label: "Aksesori", value: "Jam tangan slim" },
    ],
  };
  report.formal_wardrobe = report.formal_wardrobe || { principles: [], looks: [], tips: [], occasions: [] };
  report.formal_wardrobe.looks = padArray(report.formal_wardrobe.looks, 6, formalFallback);
  report.formal_wardrobe.tips = padArray(report.formal_wardrobe.tips, 5, "Pilih potongan yang pas di bahu");
  report.formal_wardrobe.occasions = padArray(report.formal_wardrobe.occasions, 4, "Meeting klien");

  // ---- Shopping list ----
  const clothingFallback = {
    item: "Kemeja linen", material: "Linen breathable", cut: "Oversized",
    colors: ["cream", "warm beige"], why_good: "Breathable untuk iklim tropis",
    avoid: "Poliester yang panas",
  };
  const shoesFallback = {
    item: "Loafers cokelat", material: "Kulit asli", shape: "Rounded toe",
    colors: ["chocolate brown"], why_good: "Versatile untuk formal & casual", avoid: "Hak terlalu tinggi",
  };
  const accFallback = {
    item: "Jam tangan rantai emas", material: "Stainless steel",
    shape: "Slim", colors: ["gold"], why_good: "Aksen mewah untuk gaya minimal",
  };
  const hijabItemFallback = {
    item: "Voal premium", material: "Voal", colors: ["cream", "warm beige"],
    why_good: "Tidak mudah kusut, jatuh rapi", avoid: "Bahan terlalu kaku",
  };
  report.shopping_list = report.shopping_list || {} as ReportData["shopping_list"];
  report.shopping_list.clothing = padArray(report.shopping_list.clothing, 6, clothingFallback);
  report.shopping_list.shoes_bags = padArray(report.shopping_list.shoes_bags, 4, shoesFallback);
  report.shopping_list.accessories = padArray(report.shopping_list.accessories, 3, accFallback);
  if (hijabRelevant) {
    report.shopping_list.hijab_items = padArray(report.shopping_list.hijab_items, 3, hijabItemFallback);
  } else {
    report.shopping_list.hijab_items = [];
  }
  report.shopping_list.priorities = padArray(report.shopping_list.priorities, 5, "Investasi di basic berkualitas");
  report.shopping_list.tips = padArray(report.shopping_list.tips, 3, "Cek kualitas jahitan");

  // ---- Finishing pieces ----
  report.finishing_pieces = report.finishing_pieces || {
    categories: [], starter_pack: [], tips: [], best_colors: [], finishing_notes: [],
  };
  const finalAccentName = hijabRelevant ? "Pin/Bros Hijab" : "Topi/Hair Accessories";
  const defaultFinishingCategories: ReportData["finishing_pieces"]["categories"] = [
    {
      name: "Sepatu",
      subtitle: "Bentuk & Warna",
      recommendations: ["Rounded toe atau almond toe", "Low block heel / loafers", "Chocolate brown, tan, atau cream"],
      avoid: "Sepatu neon, terlalu chunky, atau detail terlalu ramai.",
    },
    {
      name: "Tas",
      subtitle: "Bentuk & Warna",
      recommendations: ["Structured mini tote", "Shoulder bag medium", "Camel, cream, atau muted rose"],
      avoid: "Tas oversized yang menenggelamkan proporsi.",
    },
    {
      name: "Ikat Pinggang",
      subtitle: "Bentuk & Warna",
      recommendations: ["Lebar slim sampai medium", "Buckle kecil gold/brass", "Tan atau chocolate brown"],
      avoid: "Buckle besar berkilau dan kontras terlalu keras.",
    },
    {
      name: "Jam Tangan",
      subtitle: "Model & Warna",
      recommendations: ["Case kecil sampai medium", "Strap leather atau mesh", "Gold lembut, rose gold, atau brown"],
      avoid: "Dial terlalu besar dan sport-watch yang tebal.",
    },
    {
      name: "Cincin",
      subtitle: "Model & Finishing",
      recommendations: ["Thin stacking rings", "Batu kecil warna hangat", "Finishing gold atau champagne"],
      avoid: "Cincin besar dengan bentuk tajam berlebihan.",
    },
    {
      name: "Anting",
      subtitle: "Model & Ukuran",
      recommendations: ["Small hoops", "Pearl studs", "Drop earrings pendek"],
      avoid: "Anting terlalu panjang yang menarik wajah ke bawah.",
    },
    {
      name: "Kacamata",
      subtitle: "Bentuk & Warna Frame",
      recommendations: ["Rounded rectangle", "Soft cat-eye", "Tortoise, warm brown, atau champagne metal"],
      avoid: "Frame hitam pekat yang terlalu berat dekat wajah.",
    },
    {
      name: finalAccentName,
      subtitle: hijabRelevant ? "Sentuhan Lady-like" : "Bentuk & Warna",
      recommendations: hijabRelevant
        ? ["Pin pearl kecil", "Bros floral minimal", "Gold/champagne metal"]
        : ["Headband satin tipis", "Hair clip pearl kecil", "Topi structured warna netral"],
      avoid: "Aksesori besar dengan glitter atau warna terlalu mencolok.",
    },
  ];
  const existingCategories = new Map(
    (report.finishing_pieces.categories || []).map((cat) => [cat.name.toLowerCase(), cat])
  );
  report.finishing_pieces.categories = defaultFinishingCategories.map((fallback) => {
    const cat = existingCategories.get(fallback.name.toLowerCase()) || fallback;
    return {
      ...fallback,
      ...cat,
      subtitle: cat.subtitle || fallback.subtitle,
      recommendations: padArray(cat.recommendations, 3, fallback.recommendations[0]).slice(0, 3),
      avoid: cat.avoid || fallback.avoid,
    };
  });
  report.finishing_pieces.starter_pack = padArray(
    report.finishing_pieces.starter_pack, 7,
    { item: "Basic accessory", detail: "Netral dan versatile" }
  );
  report.finishing_pieces.tips = padArray(report.finishing_pieces.tips, 3, "Gunakan aksesori minimalis");
  report.finishing_pieces.best_colors = padArray(report.finishing_pieces.best_colors, 4, "gold");
  report.finishing_pieces.finishing_notes = padArray(
    report.finishing_pieces.finishing_notes, 3, "Fokus pada kualitas daripada kuantitas",
  );

  // ---- Product recommendations ----
  const prodFallback = {
    category: "Accessories", product_name: "Jam tangan minimalis",
    reason_fit: "Cocok untuk gaya natural earthy", price_text: "Rp 150.000 – 300.000",
    purchase_url: "https://shopee.co.id/",
  };
  report.product_recommendations = padArray(report.product_recommendations, 4, prodFallback);

  return report;
}

export async function analyzeSelfie(
  imageBase64: string,
  mimeType: string,
  userName: string,
  options?: { hijab?: boolean; gender?: string; quizAnswers?: Record<string, unknown> }
): Promise<ReportData> {
  const model = genAI.getGenerativeModel({
    model: "gemini-3.1-flash-lite",
    systemInstruction: SYSTEM_PROMPT,
  });

  const quiz = options?.quizAnswers;
  const quizContext = quiz ? `
User quiz answers (use these to personalize the report):
- Gender: ${quiz.gender || "unknown"}
- Hijab: ${quiz.hijab || "unknown"}
- Self-rated look score: ${quiz["look-score"] || "unknown"}/10
- Skin concerns: ${Array.isArray(quiz["skin-condition"]) ? quiz["skin-condition"].join(", ") : quiz["skin-condition"] || "none"}
- Focus area to improve: ${quiz["focus-area"] || "unknown"}
- Makeup/grooming level: ${quiz["makeup-grooming"] || "unknown"}
- Accessories worn: ${Array.isArray(quiz.accessories) ? quiz.accessories.join(", ") : quiz.accessories || "unknown"}
- Moment to level up: ${quiz.moment || "unknown"}
- Outfit issue: ${quiz["outfit-issue"] || "unknown"}
` : "";

  const hijabRelevant = !!(options?.hijab || quiz?.hijab === "hijab");

  const userPrompt = `Analyze this selfie for ${userName}.
${hijabRelevant ? "User wears hijab — include hijab_styling section and Pin/Bros Hijab in finishing_pieces." : "Set hijab_styling.relevant to false. Replace Pin/Bros Hijab category with Topi/Hair Accessories."}
Gender: ${options?.gender || quiz?.gender || "female"}.
${quizContext}

REMINDER — meet the array minimums EXACTLY (casual_wardrobe.looks=6, formal_wardrobe.looks=6, shopping_list.clothing=6, shoes_bags=4, accessories=3, product_recommendations=4). Scores are integers 0–100.`;

  const result = await callWithRetry(() =>
    model.generateContent([
      { inlineData: { data: imageBase64, mimeType } },
      { text: userPrompt },
    ])
  );

  const text = result.response.text();
  // Clean potential markdown fences and leading/trailing whitespace
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();

  let report: ReportData;
  try {
    report = JSON.parse(cleaned);
  } catch (parseErr) {
    console.error("[gemini] JSON parse failed. Raw response:", text.slice(0, 500));
    throw new Error(`Gemini returned invalid JSON: ${(parseErr as Error).message}`);
  }

  report.user_name = userName;

  // Safety net: if Gemini under-delivered on counts, fill gaps so the PDF
  // template doesn't render blank cards. Also normalize 0–10 scores to 0–100.
  report = backfillReport(report, hijabRelevant);

  return report;
}

// Keep backward-compatible export name
export const analyzeSelfe = analyzeSelfie;
