
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { image, mimeType } = body;

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: "Please upload a clothing image." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(mimeType)) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG or WEBP image." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const prompt = `
You are DRESSCODE's clothing recognition system.

Analyse the uploaded clothing image.

Identify:
1. Clothing name
2. Category (Tops, Bottoms, Dresses, Outerwear, Shoes, Accessories or Other)
3. Main colour
4. Suitable season (Summer, Winter, Spring, Autumn or All Season)
5. Pattern (Solid, Striped, Floral, Checked, Printed or Other)
6. Style (Casual, Formal, Streetwear, Minimalist, Classic, etc.)
7. A short visual description.

Return ONLY valid JSON in this exact format:

{
  "name": "Clothing item name",
  "category": "Category",
  "color": "Main colour",
  "season": "Season",
  "pattern": "Pattern",
  "style": "Style",
  "description": "Short description"
}

Do not guess details that cannot be identified.
`;

    const models = [
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ];

    let lastError = "AI models are unavailable.";

    for (const model of models) {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            model,
            input: [
              {
                type: "text",
                text: prompt,
              },
              {
                type: "image",
                data: image,
                mime_type: mimeType,
              },
            ],
            store: false,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error(`Gemini ${model} error:`, result);
        lastError =
          result.error?.message || "Gemini could not analyse the image.";
        continue;
      }

      const output = (result.steps || [])
        .filter(
          (step: { type: string }) =>
            step.type === "model_output"
        )
        .flatMap(
          (step: {
            content?: { type: string; text?: string }[];
          }) =>
            (step.content || [])
              .filter((part) => part.type === "text")
              .map((part) => part.text || "")
        )
        .join("\n")
        .trim();

      if (!output) {
        lastError = "Gemini returned an empty response.";
        continue;
      }

      try {
        const cleanedOutput = output
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/, "")
          .trim();

        const analysis = JSON.parse(cleanedOutput);

        return NextResponse.json({ analysis });
      } catch {
        console.error("Invalid Gemini JSON:", output);
        lastError = "Gemini returned an invalid clothing analysis.";
      }
    }

    return NextResponse.json(
      { error: lastError },
      { status: 503 }
    );

  } catch (error) {
    console.error("Clothing analysis error:", error);

    return NextResponse.json(
      { error: "Something went wrong while analysing the image." },
      { status: 500 }
    );
  }
}
