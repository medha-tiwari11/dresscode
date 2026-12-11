
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type GeneratedItem = {
  id: string;
  reason: string;
};

type GeneratedOutfit = {
  name: string;
  description: string;
  items: GeneratedItem[];
  styling_tip: string;
};

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
};

export default function GenerateOutfitPage() {
  const router = useRouter();

  const [occasion, setOccasion] = useState("College");
  const [weather, setWeather] = useState("Warm");
  const [extraNotes, setExtraNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [outfits, setOutfits] = useState<GeneratedOutfit[]>([]);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [error, setError] = useState("");
  const [savedOutfits, setSavedOutfits] = useState<string[]>([]);
  const [savingOutfit, setSavingOutfit] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadWardrobe() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("wardrobe_items")
        .select("id, name, category, image_url")
        .eq("user_id", session.user.id);

      if (error) {
        setError("Could not load your wardrobe.");
        return;
      }

      setWardrobe(data || []);
    }

    loadWardrobe();
  }, [router]);

  useEffect(() => {
    async function loadImages() {
      const urls: Record<string, string> = {};

      for (const item of wardrobe) {
        if (!item.image_url) continue;

        const { data } = await supabase.storage
          .from("wardrobe-images")
          .createSignedUrl(item.image_url, 3600);

        if (data?.signedUrl) {
          urls[item.id] = data.signedUrl;
        }
      }

      setImageUrls(urls);
    }

    if (wardrobe.length) {
      loadImages();
    }
  }, [wardrobe]);

  async function generateOutfits() {
    setLoading(true);
    setError("");
    setOutfits([]);
    setSavedOutfits([]);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const response = await fetch("/api/generate-outfit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          occasion,
          weather,
          extraNotes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not generate outfits.");
      }

      setOutfits(result.outfits || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveOutfit(outfit: GeneratedOutfit) {
    const outfitKey = outfit.name;

    setSavingOutfit(outfitKey);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const validItems = outfit.items.filter((generatedItem) =>
        wardrobe.some((item) => item.id === generatedItem.id)
      );

      if (validItems.length === 0) {
        throw new Error("This outfit has no valid wardrobe items.");
      }

      const { data: saved, error: outfitError } = await supabase
        .from("outfits")
        .insert({
          user_id: session.user.id,
          name: outfit.name,
          occasion,
          notes: `${outfit.description}\n\nStyling tip: ${outfit.styling_tip}`,
        })
        .select("id")
        .single();

      if (outfitError || !saved) {
        throw new Error(
          outfitError?.message || "Could not save outfit."
        );
      }

      const outfitItems = validItems.map((item) => ({
        outfit_id: saved.id,
        wardrobe_item_id: item.id,
      }));

      const { error: itemsError } = await supabase
        .from("outfit_items")
        .insert(outfitItems);

      if (itemsError) {
        await supabase
          .from("outfits")
          .delete()
          .eq("id", saved.id);

        throw new Error(itemsError.message);
      }

      setSavedOutfits((previous) => [...previous, outfitKey]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save this outfit."
      );
    } finally {
      setSavingOutfit(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-5 py-12 text-[#292722]">
      <div className="mx-auto max-w-5xl">
        <a
          href="/wardrobe"
          className="text-sm text-[#777267] hover:text-black"
        >
          ← Back to Wardrobe
        </a>

        <div className="mt-10 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#9a8e79]">
            DRESSCODE / AI STUDIO
          </p>

          <h1 className="mt-4 font-serif text-4xl md:text-5xl">
            Your Outfit Generator
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#777267]">
            Tell us where you're going. Your personal stylist will
            create outfits using clothes you already own.
          </p>
        </div>

        <section className="mx-auto mt-12 max-w-2xl rounded-3xl border border-[#e8e3d9] bg-white p-7 shadow-sm md:p-10">
          <h2 className="font-serif text-2xl">
            Let's create your look.
          </h2>

          <label className="mt-7 block text-sm font-medium">
            What's the occasion?
          </label>

          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
          >
            <option>College</option>
            <option>Casual outing</option>
            <option>Date</option>
            <option>Party</option>
            <option>Formal event</option>
            <option>Office</option>
            <option>Travel</option>
            <option>Festive occasion</option>
          </select>

          <label className="mt-6 block text-sm font-medium">
            What's the weather like?
          </label>

          <select
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
          >
            <option>Warm</option>
            <option>Hot</option>
            <option>Cool</option>
            <option>Cold</option>
            <option>Rainy</option>
            <option>Not sure</option>
          </select>

          <label className="mt-6 block text-sm font-medium">
            Anything else your stylist should know?
          </label>

          <textarea
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder="For example: I want something comfortable but polished..."
            rows={4}
            className="mt-2 w-full resize-none rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
          />

          <p className="mt-4 text-xs text-[#928a7e]">
            {wardrobe.length} clothing items available in your wardrobe
          </p>

          <button
            onClick={generateOutfits}
            disabled={loading || wardrobe.length < 2}
            className="mt-6 w-full rounded-full bg-[#292722] px-6 py-4 text-sm text-white transition hover:bg-[#514d43] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating your outfits..." : "Generate My Outfits"}
          </button>

          {error && (
            <p className="mt-4 text-center text-sm text-red-600">
              {error}
            </p>
          )}
        </section>

        {outfits.length > 0 && (
          <section className="mt-16">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-[#9a8e79]">
                CURATED FOR YOU
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Your looks, thoughtfully styled.
              </h2>
            </div>

            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {outfits.map((outfit, index) => {
                const isSaved = savedOutfits.includes(outfit.name);

                return (
                  <article
                    key={index}
                    className="rounded-3xl border border-[#e8e3d9] bg-white p-6"
                  >
                    <p className="text-xs uppercase tracking-widest text-[#a08f72]">
                      LOOK 0{index + 1}
                    </p>

                    <h3 className="mt-3 font-serif text-2xl">
                      {outfit.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#777267]">
                      {outfit.description}
                    </p>

                    <div className="mt-6 space-y-5">
                      {outfit.items.map((generatedItem) => {
                        const item = wardrobe.find(
                          (w) => w.id === generatedItem.id
                        );

                        if (!item) return null;

                        return (
                          <div
                            key={item.id}
                            className="flex gap-3"
                          >
                            {imageUrls[item.id] ? (
                              <img
                                src={imageUrls[item.id]}
                                alt={item.name}
                                className="h-20 w-16 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="h-20 w-16 rounded-xl bg-[#eeeae2]" />
                            )}

                            <div className="min-w-0">
                              <p className="text-sm font-medium">
                                {item.name}
                              </p>

                              <p className="mt-1 text-xs text-[#9a9286]">
                                {item.category}
                              </p>

                              <p className="mt-2 text-xs leading-5 text-[#777267]">
                                {generatedItem.reason}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 rounded-2xl bg-[#f8f6f1] p-4">
                      <p className="text-xs uppercase tracking-wider text-[#9a8e79]">
                        STYLING TIP
                      </p>

                      <p className="mt-2 text-sm leading-6">
                        {outfit.styling_tip}
                      </p>
                    </div>

                    <button
                      onClick={() => saveOutfit(outfit)}
                      disabled={isSaved || savingOutfit !== null}
                      className="mt-5 w-full rounded-full border border-[#292722] px-5 py-3 text-sm transition hover:bg-[#292722] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaved
                        ? "Saved to My Outfits"
                        : savingOutfit === outfit.name
                          ? "Saving..."
                          : "Save This Outfit"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {error && outfits.length > 0 && (
          <p className="mt-6 text-center text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
