export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request) {
  try {
    const { image, mediaType } = await request.json();

    if (!image || !mediaType) {
      return Response.json({ error: "Missing image or mediaType" }, { status: 400 });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: `data:${mediaType};base64,${image}` } },
              { type: "text", text: `You are a receipt parser. Extract these fields:
- merchant: store/business name
- date: in YYYY-MM-DD format
- total: final total as number only (no currency symbol)
- currency: 3-letter ISO code (USD, MYR, EUR, etc.)

Respond with ONLY a valid JSON object, no markdown, no extra text. Example:
{"merchant":"Starbucks","date":"2025-03-14","total":15.50,"currency":"MYR"}

If a field is not visible, use null.` }
            ]
          }
        ]
      })
    });

    const json = await response.json();
    console.log("OpenRouter response:", JSON.stringify(json));
if (!json.choices || !json.choices[0]) throw new Error("Bad response: " + JSON.stringify(json));
const text = json.choices[0].message.content.trim();
    const cleaned = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleaned);

    return Response.json({ data });
  } catch (err) {
    console.error("Extraction error:", err);
    return Response.json({ error: err.message || "Extraction failed" }, { status: 500 });
  }
}