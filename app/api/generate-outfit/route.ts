
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const token = request.headers
      .get("authorization")
      ?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication failed." },
        { status: 401 }
      );
    }

    const { occasion, weather, extraNotes } = await request.json();

    if (!occasion || typeof occasion !== "string") {
      return NextResponse.json(
        { error: "Please select an occasion." },
        { status: 400 }
      );
    }

    const [wardrobeResult, styleResult, bodyResult] =
      await Promise.all([
        supabase
          .from("wardrobe_items")
          .select("id, name, category, color, season")
          .eq("user_id", user.id),

        supabase
          .from("style_preferences")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),

        supabase
          .from("body_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

    if (
      wardrobeResult.error ||
      styleResult.error ||
      bodyResult.error
    ) {
      return NextResponse.json(
        { error: "Could not load your fashion profile." },
        { status: 500 }
      );
    }

    const wardrobe = wardrobeResult.data || [];

    if (wardrobe.length < 2) {
      return NextResponse.json(
        {
          error:
            "Add at least two clothing items to your wardrobe before generating outfits.",
        },
        { status: 400 }
      );
    }

    const prompt = `
You are DRESSCODE, an expert personal fashion stylist.

Generate exactly 3 different outfit combinations using ONLY
the clothing items in the user's existing wardrobe.

OCCASION:
${occasion}

WEATHER:
${weather || "Not specified"}

ADDITIONAL REQUEST:
${extraNotes || "None"}

STYLE PROFILE:
Preferred aesthetics: ${styleResult.data?.preferred_aesthetics?.join(", ") || "Not specified"}
Favourite colours: ${styleResult.data?.favourite_colours?.join(", ") || "Not specified"}
Disliked colours: ${styleResult.data?.disliked_colours?.join(", ") || "Not specified"}
Preferred styles: ${styleResult.data?.preferred_styles?.join(", ") || "Not specified"}
Comfort preference: ${styleResult.data?.comfort_preference || "Not specified"}

BODY AND FIT PROFILE:
Height: ${bodyResult.data?.height_cm || "Not provided"}
Self-selected body shape: ${bodyResult.data?.body_shape || "Not specified"}
Preferred fit: ${bodyResult.data?.preferred_fit || "Not specified"}
Preferred silhouettes: ${bodyResult.data?.preferred_silhouettes?.join(", ") || "Not specified"}
Areas to highlight: ${bodyResult.data?.areas_to_highlight || "Not specified"}
Fit dislikes: ${bodyResult.data?.fit_dislikes || "Not specified"}

AVAILABLE WARDROBE:
${wardrobe
  .map(
    (item) =>
      `ID: ${item.id} | Name: ${item.name} | Category: ${item.category} | Color: ${item.color || "Unknown"} | Season: ${item.season || "Any"}`
  )
  .join("\n")}

RULES:
1. Use only the supplied wardrobe items.
2. Every item must use its exact wardrobe ID.
3. Create 3 distinct, practical combinations.
4. Consider occasion, weather, personal style and fit preferences.
5. Do not make body judgements or infer body shape.
6. Do not invent clothing items.
7. Explain why each outfit works.
8. Return valid JSON only, without markdown.

Use this exact JSON structure:
{
  "outfits": [
    {
      "name": "Outfit name",
      "description": "Short description",
      "items": [
        {
          "id": "exact wardrobe item ID",
          "reason": "Why this item is included"
        }
      ],
      "styling_tip": "One practical styling tip"
    }
  ]
}
`;

    const models = [
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ];

    let generatedText = "";

    for (const model of models) {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY!,
          },
          body: JSON.stringify({
            model,
            input: prompt,
            store: false,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error(`Gemini ${model} error:`, result);
        continue;
      }

      generatedText = (result.steps || [])
        .filter(
          (step: { type?: string }) => step.type === "model_output"
        )
        .flatMap(
          (step: { content?: Array<{ text?: string }> }) =>
            step.content || []
        )
        .map((item: { text?: string }) => item.text || "")
        .join("\n")
        .trim();

      if (generatedText) break;
    }

    if (!generatedText) {
      return NextResponse.json(
        { error: "Outfit generation is temporarily unavailable." },
        { status: 503 }
      );
    }

    const cleanedText = generatedText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleanedText);

    if (!Array.isArray(parsed.outfits)) {
      throw new Error("Invalid outfit response.");
    }

    const validIds = new Set(wardrobe.map((item) => item.id));

    const outfits = parsed.outfits.slice(0, 3).map((outfit: any) => ({
      name: String(outfit.name || "Outfit"),
      description: String(outfit.description || ""),
      items: Array.isArray(outfit.items)
        ? outfit.items
            .filter((item: any) => validIds.has(item.id))
            .map((item: any) => ({
              id: item.id,
              reason: String(item.reason || ""),
            }))
        : [],
      styling_tip: String(outfit.styling_tip || ""),
    }));

    return NextResponse.json({ outfits });
  } catch (error) {
    console.error("Outfit generation error:", error);

    return NextResponse.json(
      { error: "Something went wrong while generating outfits." },
      { status: 500 }
    );
  }
}
