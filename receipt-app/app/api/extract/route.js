import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request) {
  try {
    const { image, mediaType } = await request.json();

    if (!image || !mediaType) {
      return Response.json(
        { error: "Missing image or mediaType" },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a receipt parser. Look at the receipt image and extract:
- merchant: the store/business name
- date: in YYYY-MM-DD format
- total: the final total amount as a number only (no currency symbol)
- currency: 3-letter ISO code (USD, MYR, EUR, GBP, SGD, etc.)

Respond with ONLY a valid JSON object, no markdown, no commentary. Example:
{"merchant":"Starbucks","date":"2025-03-14","total":15.50,"currency":"USD"}

If a field is not visible, use null for that field.`;

    const result = await model.generateContent([
      { inlineData: { data: image, mimeType: mediaType } },
      prompt,
    ]);

    const text = result.response.text().trim();
    const cleaned = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleaned);

    return Response.json({ data });
  } catch (err) {
    console.error("Extraction error:", err);
    return Response.json(
      { error: err.message || "Extraction failed" },
      { status: 500 }
    );
  }
}
