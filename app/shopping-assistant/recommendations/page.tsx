
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Recommendation = {
  name: string;
  category: string;
  color: string;
  reason: string;
  styling_tip: string;
  priority: string;
};

export default function RecommendationsPage() {
  const [occasion, setOccasion] = useState("Everyday");
  const [budget, setBudget] = useState("Flexible");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [error, setError] = useState("");
  const [savingItem, setSavingItem] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<string[]>([]);

  async function generateRecommendations() {
    setLoading(true);
    setError("");
    setRecommendations([]);
    setSavedItems([]);

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch("/api/stylist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `Act as my personal fashion shopping assistant.

Based on my existing wardrobe, body profile and style preferences, recommend exactly 5 clothing or accessory items that would genuinely improve my wardrobe.

Occasion: ${occasion}
Budget preference: ${budget}

Avoid recommending things I already own.

Return ONLY valid JSON in this exact format:
{
  "recommendations": [
    {
      "name": "Item name",
      "category": "Category",
      "color": "Suggested color",
      "reason": "Why this item suits my wardrobe",
      "styling_tip": "How I can style it",
      "priority": "High"
    }
  ]
}

Use priority values High, Medium or Low.
Do not include markdown or text outside the JSON.`,
            },
          ],
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not generate recommendations.");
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

      if (!Array.isArray(parsed.recommendations)) {
        throw new Error("The AI response did not contain recommendations.");
      }

      setRecommendations(parsed.recommendations);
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

  async function saveToWishlist(item: Recommendation) {
    setSavingItem(item.name);
    setError("");

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        window.location.href = "/login";
        return;
      }

      const { error: insertError } = await supabase
        .from("wishlist_items")
        .insert({
          user_id: userData.user.id,
          name: item.name,
          category: item.category,
          color: item.color,
          notes: `AI recommendation for ${occasion}. ${item.reason} Styling tip: ${item.styling_tip}`,
        });

      if (insertError) {
        throw insertError;
      }

      setSavedItems((previous) => [...previous, item.name]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save this item."
      );
    } finally {
      setSavingItem(null);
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

        <div className="mb-12 mt-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-[#A58A70]">
            CURATED FOR YOU
          </p>

          <h1 className="font-serif text-5xl md:text-7xl">
            Personal picks<span className="text-[#A58A70]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#77736C]">
            Discover what your wardrobe needs next. Your recommendations
            consider your existing clothes, personal style and body profile.
          </p>
        </div>

        <section className="mb-14 border border-[#E5DFD6] bg-[#FCFBF8] p-7 md:p-10">
          <p className="mb-7 text-xs tracking-[0.25em] text-[#A58A70]">
            PERSONALISE YOUR SEARCH
          </p>

          <div className="grid gap-7 md:grid-cols-2">
            <div>
              <label className="mb-3 block text-xs tracking-wider">
                WHAT ARE YOU SHOPPING FOR?
              </label>

              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full border border-[#DED9D0] bg-transparent px-4 py-4 text-sm outline-none"
              >
                <option>Everyday</option>
                <option>College</option>
                <option>Work</option>
                <option>Party</option>
                <option>Travel</option>
                <option>Special occasions</option>
              </select>
            </div>

            <div>
              <label className="mb-3 block text-xs tracking-wider">
                YOUR BUDGET
              </label>

              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-[#DED9D0] bg-transparent px-4 py-4 text-sm outline-none"
              >
                <option>Flexible</option>
                <option>Under ₹500</option>
                <option>₹500 – ₹1,000</option>
                <option>₹1,000 – ₹2,000</option>
                <option>₹2,000 – ₹5,000</option>
                <option>Above ₹5,000</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateRecommendations}
            disabled={loading}
            className="mt-9 w-full bg-[#292720] px-7 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#756653] disabled:opacity-50 md:w-auto"
          >
            {loading ? "CURATING YOUR PICKS..." : "GENERATE MY PICKS →"}
          </button>

          {error && (
            <p className="mt-5 text-sm text-red-700">{error}</p>
          )}
        </section>

        {recommendations.length > 0 && (
          <section>
            <div className="mb-8 border-b border-[#DED9D0] pb-5">
              <p className="mb-2 text-xs tracking-[0.25em] text-[#A58A70]">
                YOUR PERSONAL EDIT
              </p>
              <h2 className="font-serif text-3xl">
                Pieces worth considering
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {recommendations.map((item, index) => {
                const isSaved = savedItems.includes(item.name);

                return (
                  <article
                    key={`${item.name}-${index}`}
                    className="shop-card border border-[#E5DFD6] bg-[#FCFBF8] p-7"
                  >
                    <div className="mb-6 flex items-center justify-between">
                      <span className="font-serif text-3xl text-[#B39A80]">
                        0{index + 1}
                      </span>

                      <span className="text-[10px] tracking-widest text-[#9B8068]">
                        {item.priority?.toUpperCase()} PRIORITY
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl">{item.name}</h3>

                    <p className="mt-2 text-xs tracking-wider text-[#A58A70]">
                      {item.category} · {item.color}
                    </p>

                    <div className="mt-7 border-t border-[#E5DFD6] pt-5">
                      <p className="mb-2 text-xs tracking-widest text-[#A58A70]">
                        WHY IT BELONGS
                      </p>
                      <p className="text-sm leading-7 text-[#77736C]">
                        {item.reason}
                      </p>
                    </div>

                    <div className="mt-5">
                      <p className="mb-2 text-xs tracking-widest text-[#A58A70]">
                        STYLING TIP
                      </p>
                      <p className="text-sm leading-7 text-[#77736C]">
                        {item.styling_tip}
                      </p>
                    </div>

                    <button
                      onClick={() => saveToWishlist(item)}
                      disabled={isSaved || savingItem === item.name}
                      className="mt-7 border-b border-[#A58A70] pb-1 text-xs tracking-widest text-[#8B7057] transition hover:text-[#292720] disabled:opacity-60"
                    >
                      {isSaved
                        ? "SAVED TO WISHLIST ✓"
                        : savingItem === item.name
                          ? "SAVING..."
                          : "SAVE TO WISHLIST →"}
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/wishlist"
                className="inline-block border border-[#292720] px-7 py-4 text-xs tracking-widest transition hover:bg-[#292720] hover:text-white"
              >
                VIEW MY WISHLIST →
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
