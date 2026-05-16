import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ReportData } from "./report-data";
import type { PDFImages } from "./pdf-template";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Gemini native image generation model (supports image output, thinking, 131K input / 32K output)
const IMAGE_MODEL = "gemini-3.1-flash-image-preview";
const MAX_RETRIES = 2;
const BASE_DELAY = 3000;

export interface ImageGenerationOptions {
  hijab?: boolean;
}

async function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

async function generateImage(prompt: string, referenceImageBase64?: string, mimeType?: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: IMAGE_MODEL });

  const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

  if (referenceImageBase64 && mimeType) {
    parts.push({ inlineData: { data: referenceImageBase64, mimeType } });
  }
  parts.push({ text: prompt });

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseModalities: ["image", "text"],
        } as Record<string, unknown>,
      });

      const candidates = result.response.candidates;
      if (candidates?.[0]?.content?.parts) {
        for (const part of candidates[0].content.parts) {
          const p = part as { inlineData?: { data: string; mimeType: string } };
          if (p.inlineData?.data) {
            return `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`;
          }
        }
      }

      throw new Error("No image in response");
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : String(e);
      const isRetryable = errMsg.includes("429") || errMsg.includes("503") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("overloaded");

      if (attempt === MAX_RETRIES || !isRetryable) {
        throw e;
      }
      console.warn(`[image-gen] Retry ${attempt + 1}/${MAX_RETRIES}: ${errMsg}`);
      await sleep(BASE_DELAY * (attempt + 1));
    }
  }

  throw new Error("Unreachable");
}

export async function generateColorDrapingImages(
  selfieBase64: string,
  mimeType: string,
  colors: string[],
  options: ImageGenerationOptions = {}
): Promise<string[]> {
  const images: string[] = [];
  const target = options.hijab
    ? "Change only the hijab or fabric nearest the face"
    : "Do not add a hijab or head covering. Keep the person's natural hair visible exactly as in the reference photo; change only the top, neckline, scarf-like accessory, or fabric nearest the face";

  for (const color of colors.slice(0, 10)) {
    try {
      const prompt = `Edit this photo into a FaceCard PDF report portrait panel. Keep the person's face, identity, expression, hair/head covering state, camera angle, pose, and warm indoor background the same. ${target} to ${color}. Output a realistic, softly lit, face-centered vertical portrait crop, similar to a professional color draping report card. Do not add text or borders.`;
      const img = await generateImage(prompt, selfieBase64, mimeType);
      images.push(img);
    } catch (e) {
      console.error(`[image-gen] Draping ${color} failed:`, e instanceof Error ? e.message : e);
      images.push(createColorPlaceholder(color));
    }
    await sleep(1500);
  }

  return images;
}

export async function generateMakeupLookImages(
  selfieBase64: string,
  mimeType: string,
  looks: ReportData["makeup_direction"]["daily_looks"],
  options: ImageGenerationOptions = {}
): Promise<string[]> {
  const images: string[] = [];
  const hairInstruction = options.hijab
    ? "Keep the person's hijab shape and coverage exactly the same."
    : "Do not add a hijab or head covering; keep the person's natural hair visible exactly as in the reference photo.";

  for (const look of looks.slice(0, 3)) {
    try {
      const prompt = `Edit this photo into a FaceCard makeup report panel for "${look.name}". Apply subtle, natural makeup changes only: ${look.works.join(", ")}. Goal: ${look.goal}. Keep the person's identity, expression, camera angle, pose, and warm indoor background consistent. ${hairInstruction} Output a realistic close-up portrait crop with clean skin, soft lighting, no text, no border.`;
      const img = await generateImage(prompt, selfieBase64, mimeType);
      images.push(img);
    } catch (e) {
      console.error(`[image-gen] Makeup ${look.name} failed:`, e instanceof Error ? e.message : e);
      images.push(createColorPlaceholder("#f5e6e8"));
    }
    await sleep(1500);
  }

  return images;
}

export async function generateOutfitImages(
  looks: ReportData["casual_wardrobe"]["looks"],
  archetype: string,
  selfieBase64?: string,
  mimeType?: string,
  options: ImageGenerationOptions = {}
): Promise<string[]> {
  const images: string[] = [];
  const hairInstruction = options.hijab
    ? "Keep the existing hijab style, coverage, face, identity, camera angle, pose, and background from the reference photo. Do not change the hijab except where clothing naturally touches it."
    : "Do not add a hijab or head covering. Keep the person's natural hair, face, identity, camera angle, pose, and background from the reference photo.";

  for (const look of looks.slice(0, 6)) {
    try {
      const prompt = `Edit the reference photo into a consistent FaceCard wardrobe panel for the outfit "${look.name}". ${hairInstruction} Change only the outfit/wardrobe: ${look.key_items.join(", ")}. Colors: ${look.colors.join(", ")}. Silhouette: ${look.silhouette}. Style archetype: ${archetype}. Keep the same warm indoor room, lighting, framing, and angle across all wardrobe panels. Output a realistic vertical fashion portrait, no text, no border.`;
      const img = await generateImage(prompt, selfieBase64, mimeType);
      images.push(img);
    } catch (e) {
      console.error(`[image-gen] Outfit ${look.name} failed:`, e instanceof Error ? e.message : e);
      images.push(createColorPlaceholder("#f0f5e8"));
    }
    await sleep(1500);
  }

  return images;
}

export async function generateFormalOutfitImages(
  looks: ReportData["formal_wardrobe"]["looks"],
  archetype: string,
  selfieBase64?: string,
  mimeType?: string,
  options: ImageGenerationOptions = {}
): Promise<string[]> {
  const images: string[] = [];
  const hairInstruction = options.hijab
    ? "Keep the existing hijab style, coverage, face, identity, camera angle, pose, and background from the reference photo."
    : "Do not add a hijab or head covering. Keep the person's natural hair, face, identity, camera angle, pose, and background from the reference photo.";

  for (const look of looks.slice(0, 6)) {
    try {
      const items = look.items.map(it => `${it.label}: ${it.value}`).join(", ");
      const prompt = `Edit the reference photo into a consistent FaceCard formal wardrobe panel for "${look.name}". ${hairInstruction} Change only the outfit/wardrobe. Items: ${items}. Colors: ${look.palette.join(", ")}. Style: ${archetype}, smart professional. Keep the same warm indoor room, lighting, framing, and angle across all formal wardrobe panels. Output a realistic vertical fashion portrait, no text, no border.`;
      const img = await generateImage(prompt, selfieBase64, mimeType);
      images.push(img);
    } catch (e) {
      console.error(`[image-gen] Formal ${look.name} failed:`, e instanceof Error ? e.message : e);
      images.push(createColorPlaceholder("#f5f0f8"));
    }
    await sleep(1500);
  }

  return images;
}

export async function generateAccessoryImages(
  selfieBase64: string,
  mimeType: string,
  archetype: string,
  options: ImageGenerationOptions = {}
): Promise<string[]> {
  const hairInstruction = options.hijab
    ? "Keep the existing hijab style and coverage exactly the same."
    : "Do not add a hijab or head covering; keep natural hair visible exactly as in the reference photo.";
  const headwearCategory = options.hijab ? "hijab pin or small brooch" : "minimal hair clip or slim headband";
  const prompts = [
    `Edit this portrait into a FaceCard accessories report panel. Keep identity, smile, camera angle, and warm background. ${hairInstruction} Add soft round eyeglasses with thin warm taupe or gold frame. Realistic, front-facing portrait, no text, no border. Style archetype: ${archetype}.`,
    `Edit this portrait into a FaceCard accessories report panel. Keep identity, smile, camera angle, and warm background. ${hairInstruction} Add soft square eyeglasses with transparent warm beige frame. Realistic, front-facing portrait, no text, no border. Style archetype: ${archetype}.`,
    `Edit this portrait into a FaceCard accessories report panel. Keep identity, smile, camera angle, and warm background. ${hairInstruction} Add thin round metal eyeglasses in soft gold. Realistic, front-facing portrait, no text, no border. Style archetype: ${archetype}.`,
    `Edit this portrait into a less-recommended accessories comparison panel. Keep identity and background. Add oversized dark thick eyeglasses. Realistic front-facing portrait, no text, no border.`,
    `Edit this portrait into a less-recommended accessories comparison panel. Keep identity and background. ${hairInstruction} Add a narrow angular black glasses frame. Realistic front-facing portrait, no text, no border.`,
    `Edit this portrait into a less-recommended accessories comparison panel. Keep identity and background. ${hairInstruction} Add oversized dark sunglasses that feel too dominant. Realistic front-facing portrait, no text, no border.`,
    `Edit this portrait into a FaceCard near-face accessory panel. Keep identity and warm background. ${hairInstruction} Show small pearl or gold earrings and a delicate necklace if visible, realistic soft light, no text, no border.`,
    `Edit this portrait into a FaceCard near-face accessory panel. Keep identity and warm background. ${hairInstruction} Show an accessory look that is too large and visually heavy near the face, realistic soft light, no text, no border.`,
    `Edit this portrait into a FaceCard accessory detail panel. Keep identity and warm background. ${hairInstruction} Add a recommended ${headwearCategory} in pearl or soft gold, subtle and elegant, no text, no border.`,
    `Edit this portrait into a FaceCard accessory detail panel. Keep identity and warm background. ${hairInstruction} Add a less recommended oversized shiny ${headwearCategory}, realistic, no text, no border.`,
    `Edit this portrait into a FaceCard accessory panel. Keep identity and warm background. ${hairInstruction} Add a slim warm-toned watch and delicate ring visible near the lower frame, realistic, no text, no border.`,
    `Edit this portrait into a FaceCard accessory panel. Keep identity and warm background. ${hairInstruction} Add a bulky watch and heavy rings as a less recommended example, realistic, no text, no border.`,
  ];

  const images: string[] = [];
  for (const prompt of prompts) {
    try {
      images.push(await generateImage(prompt, selfieBase64, mimeType));
    } catch (e) {
      console.error("[image-gen] Accessory image failed:", e instanceof Error ? e.message : e);
      images.push(createColorPlaceholder("#f5e8e4"));
    }
    await sleep(1500);
  }
  return images;
}

export async function generateAllPDFImages(
  selfieBase64: string,
  mimeType: string,
  report: ReportData,
  options: ImageGenerationOptions = {}
): Promise<PDFImages> {
  console.log("[images] Starting image generation...");
  const generationOptions = { hijab: options.hijab ?? report.hijab_styling?.relevant };

  let colorDraping: string[] = [];
  let makeupLooks: string[] = [];
  let outfitMockups: string[] = [];
  let formalOutfitMockups: string[] = [];
  let accessoryMockups: string[] = [];

  try {
    const drapingColors = [
      ...report.color_direction.best_colors,
      ...report.color_direction.safe_neutrals,
      ...report.color_direction.avoid_colors,
    ];
    // Run color draping + makeup in parallel (both need selfie reference)
    // Run outfit + formal outfit in parallel (no reference needed)
    const [drapingResult, makeupResult] = await Promise.allSettled([
      generateColorDrapingImages(selfieBase64, mimeType, drapingColors, generationOptions),
      generateMakeupLookImages(selfieBase64, mimeType, report.makeup_direction.daily_looks, generationOptions),
    ]);

    if (drapingResult.status === "fulfilled") colorDraping = drapingResult.value;
    if (makeupResult.status === "fulfilled") makeupLooks = makeupResult.value;

    const [outfitResult, formalResult] = await Promise.allSettled([
      generateOutfitImages(report.casual_wardrobe.looks, report.archetype, selfieBase64, mimeType, generationOptions),
      report.formal_wardrobe?.looks?.length
        ? generateFormalOutfitImages(report.formal_wardrobe.looks, report.archetype, selfieBase64, mimeType, generationOptions)
        : Promise.resolve([]),
    ]);

    if (outfitResult.status === "fulfilled") outfitMockups = outfitResult.value;
    if (formalResult.status === "fulfilled") formalOutfitMockups = formalResult.value;

    const accessoryResult = await Promise.allSettled([
      generateAccessoryImages(selfieBase64, mimeType, report.archetype, generationOptions),
    ]);
    if (accessoryResult[0].status === "fulfilled") accessoryMockups = accessoryResult[0].value;
  } catch (e) {
    console.error("[images] Image generation failed entirely:", e);
  }

  console.log(`[images] Generated: ${colorDraping.length} draping, ${makeupLooks.length} makeup, ${outfitMockups.length} casual, ${formalOutfitMockups.length} formal`);

  return {
    userPhoto: `data:${mimeType};base64,${selfieBase64}`,
    colorDraping,
    makeupLooks,
    outfitMockups,
    formalOutfitMockups,
    accessoryMockups,
  };
}

function createColorPlaceholder(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
    <rect width="300" height="400" fill="${color}" rx="12"/>
    <text x="150" y="200" text-anchor="middle" fill="#666" font-family="sans-serif" font-size="14">Image</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
