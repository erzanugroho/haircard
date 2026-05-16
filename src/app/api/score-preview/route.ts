import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { rateLimit } from "@/lib/rate-limit";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const limiter = rateLimit({ limit: 5, windowMs: 60_000 });

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  const limited = limiter(request);
  if (limited) return limited;

  try {
    const formData = await request.formData();
    const selfie = formData.get("selfie") as File | null;
    const quizRaw = formData.get("quiz_answers") as string | null;

    if (!selfie || !selfie.type.startsWith("image/")) {
      return NextResponse.json({ error: "Image required" }, { status: 400 });
    }

    if (selfie.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Image too large (max 10MB)" }, { status: 400 });
    }

    const buffer = Buffer.from(await selfie.arrayBuffer());
    const base64 = buffer.toString("base64");

    let quiz: Record<string, unknown> = {};
    if (quizRaw) {
      try { quiz = JSON.parse(quizRaw); } catch { /* ignore malformed quiz */ }
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3.1-flash-lite",
      systemInstruction: "You are a personal style analyst. Analyze selfies and return structured JSON assessments.",
    });

    const prompt = `Look at this selfie and give a quick style assessment.
${quiz.gender ? `Gender: ${quiz.gender}` : ""}
${quiz.hijab ? `Hijab: ${quiz.hijab}` : ""}
${quiz["focus-area"] ? `Focus area: ${quiz["focus-area"]}` : ""}

Return ONLY valid JSON (no markdown):
{
  "current_score": <number 1-100>,
  "potential_score": <number 1-100>,
  "archetype": "<2-3 word style archetype in Indonesian>",
  "best_feature": "<one best visible feature in Indonesian>",
  "one_liner": "<one encouraging sentence in Indonesian about their style potential>"
}`;

    const result = await model.generateContent([
      { inlineData: { data: base64, mimeType: selfie.type } },
      { text: prompt },
    ]);

    const text = result.response.text()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/, "")
      .trim();

    const data = JSON.parse(text);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Score preview error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
