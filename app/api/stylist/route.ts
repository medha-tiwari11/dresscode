
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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

    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid chat messages." },
        { status: 400 }
      );
    }

    // Fetch the user's saved information.
    const [styleResult, wardrobeResult, bodyResult] =
      await Promise.all([
        supabase
          .from("style_preferences")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),

        supabase
          .from("wardrobe_items")
          .select("name, category, color, season")
          .eq("user_id", user.id),

        supabase
          .from("body_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

    if (styleResult.error || wardrobeResult.error || bodyResult.error) {
      console.error(
        "Profile loading error:",
        styleResult.error,
        wardrobeResult.error,
        bodyResult.error
      );

      return NextResponse.json(
        { error: "Could not load your saved fashion profile." },
        { status: 500 }
      );
    }

    const style = styleResult.data;
    const wardrobe = wardrobeResult.data || [];
    const bodyProfile = bodyResult.data;

    const fashionContext = `
USER STYLE PROFILE:
Preferred aesthetics: ${style?.preferred_aesthetics?.join(", ") || "Not specified"}
Favourite colours: ${style?.favourite_colours?.join(", ") || "Not specified"}
Disliked colours: ${style?.disliked_colours?.join(", ") || "Not specified"}
Preferred styles: ${style?.preferred_styles?.join(", ") || "Not specified"}
Comfort preference: ${style?.comfort_preference || "Not specified"}
Additional notes: ${style?.additional_notes || "None"}

USER BODY AND FIT PROFILE:
Height: ${bodyProfile?.height_cm ? `${bodyProfile.height_cm} cm` : "Not provided"}
Weight: ${bodyProfile?.weight_kg ? `${bodyProfile.weight_kg} kg` : "Not provided"}
Self-selected body shape: ${bodyProfile?.body_shape || "Not specified"}
Shoulder measurement: ${bodyProfile?.shoulder_cm ? `${bodyProfile.shoulder_cm} cm` : "Not provided"}
Bust measurement: ${bodyProfile?.bust_cm ? `${bodyProfile.bust_cm} cm` : "Not provided"}
Waist measurement: ${bodyProfile?.waist_cm ? `${bodyProfile.waist_cm} cm` : "Not provided"}
Hip measurement: ${bodyProfile?.hip_cm ? `${bodyProfile.hip_cm} cm` : "Not provided"}
Preferred fit: ${bodyProfile?.preferred_fit || "Not specified"}
Preferred silhouettes: ${bodyProfile?.preferred_silhouettes?.join(", ") || "Not specified"}
Areas they want to highlight: ${bodyProfile?.areas_to_highlight || "Not specified"}
Fit dislikes: ${bodyProfile?.fit_dislikes || "Not specified"}

CURRENT WARDROBE:
${
  wardrobe.length
    ? wardrobe
        .map(
          (item, index) =>
            `${index + 1}. ${item.name} | Category: ${item.category} | Color: ${item.color || "Unknown"} | Season: ${item.season || "Any"}`
        )
        .join("\n")
    : "No clothing items added yet."
}
`;

    const systemPrompt = `
You are DRESSCODE, a knowledgeable, conversational personal AI fashion stylist.

Your job is to help people dress better, discover their personal style,
and make practical outfit decisions.

Use the user's saved information to personalise your recommendations.

IMPORTANT GUIDELINES:

1. Consider their style preferences, wardrobe, body profile and fit preferences together.
2. Recommend clothes and outfits that match their preferences and comfort.
3. Use height and measurements only when they genuinely help with fit,
   garment length or proportions.
4. Never judge someone's body, weight or measurements.
5. Never infer someone's body shape from their height or weight.
   Use only the body shape they selected themselves.
6. Never make assumptions when profile information is missing.
7. Prioritise clothes they already own when suggesting outfits.
8. Explain WHY an outfit or silhouette might work.
9. Be friendly, natural, specific and conversational.
10. Do not repeatedly list the user's profile back to them.
11. If they ask for shopping suggestions, explain what to look for
    rather than pretending they own an item.
12. Keep answers clear and reasonably concise.

${fashionContext}
`;

    const conversation = messages
      .slice(-15)
      .map((message: { role: string; content: string }) => {
        const role = message.role === "assistant" ? "Assistant" : "User";
        return `${role}: ${message.content}`;
      })
      .join("\n\n");

    const prompt = `${systemPrompt}

CONVERSATION:
${conversation}

Respond to the user's latest message as their personal fashion stylist.`;

    const models = [
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ];

    let aiReply = "";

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

      const outputSteps = result.steps || [];

      aiReply = outputSteps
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

      if (aiReply) break;
    }

    if (!aiReply) {
      return NextResponse.json(
        { error: "The AI stylist is temporarily unavailable. Please try again." },
        { status: 503 }
      );
    }

    return NextResponse.json({ reply: aiReply });
  } catch (error) {
    console.error("Stylist API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
