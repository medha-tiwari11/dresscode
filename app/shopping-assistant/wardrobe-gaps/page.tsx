
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type GapAnalysis = {
  summary: string;
  missing_essentials: {
    name: string;
    category: string;
    reason: string;
    priority: string;
  }[];
  colour_suggestions: {
    colour: string;
    reason: string;
  }[];
  styling_opportunities: string[];
  shopping_priority: string;
};

export default function WardrobeGapsPage() {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<GapAnalysis | null>(null);
  const [error, setError] = useState("");

  async function analyseWardrobe() {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session?.access_token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch("/api/stylist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Act as an expert personal wardrobe analyst.

Analyse my existing wardrobe using the wardrobe, body profile and style preferences provided in your context.

Identify genuine gaps. Do not recommend items I already own.

Return exactly this JSON structure:

{
  "summary": "A short overview of my wardrobe",
  "missing_essentials": [
    {
      "name": "Clothing item",
      "category": "Category",
      "reason": "Why this is missing and useful",
      "priority": "High"
    }
  ],
  "colour_suggestions": [
    {
      "colour": "Colour name",
      "reason": "Why this colour complements my wardrobe"
    }
  ],
  "styling_opportunities": [
    "An outfit combination I could create using clothes I already own"
  ],
  "shopping_priority": "The single most useful type of item I should purchase next"
}

Provide 4 to 6 missing essentials, 3 to 4 colour suggestions and 3 styling opportunities.

Be realistic. Do not assume that every wardrobe needs the same basics.
Use High, Medium or Low for priority.
Return ONLY valid JSON. No markdown or text outside the JSON.`,
            },
          ],
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Wardrobe analysis failed.");
      }

      const reply =
        result.reply || result.message || result.content || "";

      if (typeof reply !== "string") {
        throw new Error("Unexpected response from the AI Stylist.");
      }

      const cleaned = reply
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);

      if (
        !parsed.summary ||
        !Array.isArray(parsed.missing_essentials) ||
        !Array.isArray(parsed.colour_suggestions) ||
        !Array.isArray(parsed.styling_opportunities)
      ) {
        throw new Error("The AI returned an incomplete wardrobe analysis.");
      }

      setAnalysis(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveItem(item: GapAnalysis["missing_essentials"][number]) {
    try {
      const { data, error: userError } = await supabase.auth.getUser();

      if (userError || !data.user) {
        window.location.href = "/login";
        return;
      }

      const { error: insertError } = await supabase
        .from("wishlist_items")
        .insert({
          user_id: data.user.id,
          name: item.name,
          category: item.category,
          notes: `Suggested by your DRESSCODE Wardrobe Gap Analysis. ${item.reason}`,
        });

      if (insertError) throw insertError;

      alert(`${item.name} added to your wishlist.`);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Could not save this item."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] px-6 py-16 text-[#292720] md:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/shopping-assistant"
          className="text-xs tracking-widest text-[#9B8068]"
        >
          ← SHOPPING ASSISTANT
        </Link>

        <header className="mb-12 mt-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-[#A58A70]">
            YOUR WARDROBE, DECODED
          </p>

          <h1 className="font-serif text-5xl md:text-7xl">
            Find the gaps<span className="text-[#A58A70]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#77736C]">
            You don't need more clothes. You need the right pieces.
            Let DRESSCODE analyse what you own and discover what
            could make your wardrobe more versatile.
          </p>
        </header>

        <section className="mb-14 border border-[#E5DFD6] bg-[#FCFBF8] p-8 md:p-12">
          <p className="mb-4 text-xs tracking-[0.25em] text-[#A58A70]">
            AI WARDROBE AUDIT
          </p>

          <h2 className="font-serif text-3xl">
            Let's see what your wardrobe needs.
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#77736C]">
            Your analysis uses your saved clothing items, body profile
            and personal style preferences to identify meaningful gaps.
          </p>

          <button
            onClick={analyseWardrobe}
            disabled={loading}
            className="mt-8 bg-[#292720] px-8 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#756653] disabled:opacity-50"
          >
            {loading ? "ANALYSING YOUR WARDROBE..." : "ANALYSE MY WARDROBE →"}
          </button>

          {error && (
            <p className="mt-5 text-sm text-red-700">{error}</p>
          )}
        </section>

        {analysis && (
          <div className="space-y-14">
            {/* OVERVIEW */}
            <section>
              <p className="mb-4 text-xs tracking-[0.25em] text-[#A58A70]">
                THE BIG PICTURE
              </p>

              <h2 className="mb-5 font-serif text-3xl">
                Your wardrobe report
              </h2>

              <p className="max-w-3xl text-base leading-8 text-[#77736C]">
                {analysis.summary}
              </p>
            </section>

            {/* MISSING ESSENTIALS */}
            <section>
              <div className="mb-7 border-b border-[#DED9D0] pb-5">
                <p className="mb-3 text-xs tracking-[0.25em] text-[#A58A70]">
                  WHAT YOU MIGHT BE MISSING
                </p>

                <h2 className="font-serif text-3xl">
                  The missing pieces.
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {analysis.missing_essentials.map((item, index) => (
                  <article
                    key={`${item.name}-${index}`}
                    className="shop-card border border-[#E5DFD6] bg-[#FCFBF8] p-7"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="font-serif text-3xl text-[#B39A80]">
                        0{index + 1}
                      </span>

                      <span className="text-[10px] tracking-widest text-[#9B8068]">
                        {item.priority?.toUpperCase()} PRIORITY
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-xs tracking-wider text-[#A58A70]">
                      {item.category}
                    </p>

                    <p className="mt-5 text-sm leading-7 text-[#77736C]">
                      {item.reason}
                    </p>

                    <button
                      onClick={() => saveItem(item)}
                      className="mt-7 border-b border-[#A58A70] pb-1 text-xs tracking-widest text-[#8B7057] hover:text-[#292720]"
                    >
                      ADD TO WISHLIST →
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* COLOUR SUGGESTIONS */}
            <section>
              <p className="mb-3 text-xs tracking-[0.25em] text-[#A58A70]">
                EXPAND YOUR PALETTE
              </p>

              <h2 className="mb-7 font-serif text-3xl">
                Colours worth exploring.
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                {analysis.colour_suggestions.map((item, index) => (
                  <div
                    key={`${item.colour}-${index}`}
                    className="border border-[#E5DFD6] bg-[#FCFBF8] p-6"
                  >
                    <h3 className="font-serif text-xl">
                      {item.colour}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#77736C]">
                      {item.reason}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* STYLING OPPORTUNITIES */}
            <section>
              <p className="mb-3 text-xs tracking-[0.25em] text-[#A58A70]">
                SHOP YOUR OWN CLOSET
              </p>

              <h2 className="mb-7 font-serif text-3xl">
                Outfits you could create.
              </h2>

              <div className="space-y-4">
                {analysis.styling_opportunities.map((tip, index) => (
                  <div
                    key={index}
                    className="flex gap-5 border-b border-[#DED9D0] py-5"
                  >
                    <span className="font-serif text-2xl text-[#B39A80]">
                      0{index + 1}
                    </span>

                    <p className="text-sm leading-7 text-[#77736C]">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* FINAL PRIORITY */}
            <section className="bg-[#EDE7DE] p-8 md:p-12">
              <p className="mb-4 text-xs tracking-[0.25em] text-[#9B8068]">
                YOUR NEXT BEST PURCHASE
              </p>

              <h2 className="font-serif text-3xl">
                Start here.
              </h2>

              <p className="mt-5 text-lg leading-8 text-[#655B50]">
                {analysis.shopping_priority}
              </p>

              <Link
                href="/shopping-assistant/recommendations"
                className="mt-8 inline-block border border-[#292720] px-7 py-4 text-xs tracking-widest transition hover:bg-[#292720] hover:text-white"
              >
                GET PERSONAL PICKS →
              </Link>
            </section>

            <div className="pb-10 text-center">
              <Link
                href="/wishlist"
                className="text-xs tracking-widest text-[#8B7057] underline underline-offset-4"
              >
                VIEW MY WISHLIST
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
