
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const MAX_MESSAGES = 15;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_TOTAL_LENGTH = 12000;
const MAX_REQUEST_SIZE = 150_000;
const MAX_WARDROBE_ITEMS = 100;

export async function POST(request: NextRequest) {
  try {
    // 1. AUTHENTICATION
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authHeader.slice(7);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!supabaseUrl || !supabaseKey || !geminiApiKey) {
      return NextResponse.json(
        { error: "Server configuration is incomplete." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid or expired session." },
        { status: 401 }
      );
    }

    // 2. REQUEST SIZE VALIDATION
    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (
      !Number.isFinite(contentLength) ||
      contentLength > MAX_REQUEST_SIZE
    ) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 }
      );
    }

    // 3. VALIDATE MESSAGES
    let body: { messages?: unknown };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const messages = body?.messages;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > MAX_MESSAGES
    ) {
      return NextResponse.json(
        { error: "Invalid conversation." },
        { status: 400 }
      );
    }

    let totalLength = 0;

    for (const message of messages) {
      if (
        !message ||
        typeof message !== "object" ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        message.content.trim().length === 0 ||
        message.content.length > MAX_MESSAGE_LENGTH
      ) {
        return NextResponse.json(
          { error: "Invalid message format." },
          { status: 400 }
        );
      }

      totalLength += message.content.length;
    }

    if (totalLength > MAX_TOTAL_LENGTH) {
      return NextResponse.json(
        { error: "Conversation is too long." },
        { status: 400 }
      );
    }

    if (messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "The latest message must be from the user." },
        { status: 400 }
      );
    }

    // 4. FETCH USER'S FASHION DATA
    const [styleResult, wardrobeResult, bodyResult] =
      await Promise.all([
        supabase
          .from("style_preferences")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),

        supabase
          .from("wardrobe_items")
          .select("id, name, category, color, season")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(MAX_WARDROBE_ITEMS),

        supabase
          .from("body_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

    if (
      styleResult.error ||
      wardrobeResult.error ||
      bodyResult.error
    ) {
      console.error("Fashion data error:", {
        style: styleResult.error,
        wardrobe: wardrobeResult.error,
        body: bodyResult.error,
      });

      return NextResponse.json(
        { error: "Could not load your fashion profile." },
        { status: 500 }
      );
    }

    const style = styleResult.data;
    const wardrobe = wardrobeResult.data || [];
    const bodyProfile = bodyResult.data;

    // 5. BUILD PERSONALIZED FASHION CONTEXT
    const fashionContext = {
      stylePreferences: style
        ? {
            preferredAesthetics: style.preferred_aesthetics,
            favouriteColours: style.favourite_colours,
            dislikedColours: style.disliked_colours,
            preferredStyles: style.preferred_styles,
            comfortPreference: style.comfort_preference,
            additionalNotes: style.additional_notes,
          }
        : null,

      bodyAndFitProfile: bodyProfile
        ? {
            heightCm: bodyProfile.height_cm,
            weightKg: bodyProfile.weight_kg,
            bodyShape: bodyProfile.body_shape,
            preferredFit: bodyProfile.preferred_fit,
            preferredSilhouettes:
              bodyProfile.preferred_silhouettes,
            areasToHighlight: bodyProfile.areas_to_highlight,
            fitDislikes: bodyProfile.fit_dislikes,
          }
        : null,

      wardrobe: wardrobe.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        color: item.color,
        season: item.season,
      })),
    };

    // 6. STYLIST INSTRUCTIONS
    const systemPrompt = `
You are DRESSCODE, a friendly, knowledgeable and conversational
personal AI fashion stylist.

Your job is to help users dress better through practical,
personalized and realistic fashion advice.

USER'S FASHION PROFILE:
${JSON.stringify(fashionContext)}

IMPORTANT RULES:

1. Personalize suggestions using the available style profile,
body profile and wardrobe.

2. Prioritize clothes the user already owns.

3. Never judge, shame or criticize someone's body, weight or appearance.

4. Never assume a body shape, measurement or preference that
the user has not provided.

5. If profile information is missing, ask naturally when necessary.

6. Give practical outfit combinations, colour suggestions,
styling tips and accessory recommendations.

7. Respect disliked colours, fit preferences and comfort needs.

8. Never claim an outfit is in the user's wardrobe unless it
appears in the wardrobe data.

9. Clearly identify shopping suggestions as items the user
does not currently own.

10. Keep responses conversational, clear and reasonably concise.

11. Do not provide medical, weight-loss or body-transformation advice.

12. You are a fashion stylist, not a virtual try-on tool.
Do not claim to simulate realistic garment fit on the user's body.
`;

    // 7. CONVERT CHAT HISTORY INTO PLAIN TEXT
    const conversationText = messages
      .map((message) => {
        const speaker =
          message.role === "assistant" ? "DRESSCODE" : "USER";

        return `${speaker}: ${message.content}`;
      })
      .join("\n\n");

    // 8. CALL GEMINI
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 30000);

    let geminiResponse: Response | null = null;

    const models = [
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ];

    try {
      for (const model of models) {
        geminiResponse = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiApiKey,
            },
            body: JSON.stringify({
              model,
              system_instruction: systemPrompt,
              input: conversationText,
              store: false,
            }),
            signal: controller.signal,
          }
        );

        if (geminiResponse.ok) {
          break;
        }

        const shouldTryFallback =
          geminiResponse.status === 429 ||
          geminiResponse.status >= 500;

        if (!shouldTryFallback) {
          break;
        }
      }
    } finally {
      clearTimeout(timeout);
    }

    // 9. HANDLE GEMINI ERRORS
    if (!geminiResponse || !geminiResponse.ok) {
      const errorText = geminiResponse
        ? await geminiResponse.text()
        : "No response from Gemini.";

      console.error("Gemini API error:", errorText);

      return NextResponse.json(
        {
          error:
            "Your stylist is temporarily unavailable. Please try again.",
        },
        { status: 503 }
      );
    }

    // 10. EXTRACT AI REPLY
    const result = await geminiResponse.json();

    let aiReply = "";

    if (Array.isArray(result.steps)) {
      for (const step of result.steps) {
        if (
          step.type === "model_output" &&
          Array.isArray(step.content)
        ) {
          for (const content of step.content) {
            if (
              content.type === "text" &&
              typeof content.text === "string"
            ) {
              aiReply += content.text;
            }
          }
        }
      }
    }

    if (!aiReply.trim()) {
      console.error("Unexpected Gemini response:", result);

      return NextResponse.json(
        { error: "The stylist could not generate a reply." },
        { status: 503 }
      );
    }

    // 11. RETURN RESPONSE
    return NextResponse.json({
      reply: aiReply.trim(),
    });
  } catch (error) {
    console.error("Stylist API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
