
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type ClothingItem = {
  id: string;
  name: string;
  category: string;
  image: string;
  color: string;
  season: string;
};

type SavedOutfit = {
  id: string;
  name: string;
  occasion: string;
  notes: string | null;
  items: ClothingItem[];
};

export default function OutfitsPage() {
  const router = useRouter();

  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<SavedOutfit[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("Casual");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  async function getImageUrl(path: string | null) {
    if (!path) return "";

    const { data, error } = await supabase.storage
      .from("wardrobe-images")
      .createSignedUrl(path, 3600);

    if (error) throw error;

    return data.signedUrl;
  }

  async function loadData() {
    setPageError("");

    try {
      // Check whether the user has a valid login session.
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session) {
        router.replace("/login");
        return;
      }

      const userId = sessionData.session.user.id;

      // Load clothing items.
      const { data: clothingData, error: clothingError } =
        await supabase
          .from("wardrobe_items")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

      if (clothingError) throw clothingError;

      const formattedClothes = await Promise.all(
        (clothingData || []).map(async (item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          image: await getImageUrl(item.image_url),
          color: item.color || "Black",
          season: item.season || "All seasons",
        }))
      );

      setClothes(formattedClothes);

      // Load saved outfits and their clothing relationships.
      const { data: outfitData, error: outfitError } =
        await supabase
          .from("outfits")
          .select(`
            id,
            name,
            occasion,
            notes,
            outfit_items (
              wardrobe_item_id
            )
          `)
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

      if (outfitError) throw outfitError;

      const formattedOutfits: SavedOutfit[] = (outfitData || []).map(
        (outfit: any) => ({
          id: outfit.id,
          name: outfit.name,
          occasion: outfit.occasion,
          notes: outfit.notes,
          items: (outfit.outfit_items || [])
            .map((entry: any) =>
              formattedClothes.find(
                (item) => item.id === entry.wardrobe_item_id
              )
            )
            .filter(Boolean) as ClothingItem[],
        })
      );

      setOutfits(formattedOutfits);
    } catch (error) {
      console.error("Outfit loading error:", error);

      setPageError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading outfits."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function toggleItem(id: string) {
    setSelectedItems((previous) =>
      previous.includes(id)
        ? previous.filter((itemId) => itemId !== id)
        : [...previous, id]
    );
  }

  async function saveOutfit() {
    if (!name.trim()) {
      alert("Please enter an outfit name.");
      return;
    }

    if (selectedItems.length === 0) {
      alert("Please select at least one clothing item.");
      return;
    }

    setSaving(true);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session) {
        router.replace("/login");
        return;
      }

      const userId = sessionData.session.user.id;

      // Create the outfit record.
      const { data: newOutfit, error: outfitError } =
        await supabase
          .from("outfits")
          .insert({
            user_id: userId,
            name: name.trim(),
            occasion,
            notes: notes.trim() || null,
          })
          .select()
          .single();

      if (outfitError) throw outfitError;

      // Connect the selected clothing items to this outfit.
      const outfitItems = selectedItems.map((itemId) => ({
        outfit_id: newOutfit.id,
        wardrobe_item_id: itemId,
      }));

      const { error: itemsError } = await supabase
        .from("outfit_items")
        .insert(outfitItems);

      if (itemsError) {
        await supabase
          .from("outfits")
          .delete()
          .eq("id", newOutfit.id)
          .eq("user_id", userId);

        throw itemsError;
      }

      setName("");
      setNotes("");
      setOccasion("Casual");
      setSelectedItems([]);

      await loadData();

      alert("Your outfit has been saved!");
    } catch (error) {
      console.error("Outfit saving error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not save your outfit."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteOutfit(id: string) {
    if (!confirm("Are you sure you want to delete this outfit?")) {
      return;
    }

    const { error } = await supabase
      .from("outfits")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setOutfits((previous) =>
      previous.filter((outfit) => outfit.id !== id)
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8F6F2] p-10 text-[#292722]">
        Loading your outfits...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] px-6 py-12 text-[#292722]">
      <div className="mx-auto max-w-7xl">

        <a href="/wardrobe" className="text-sm underline">
          Back to wardrobe
        </a>

        <header className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-[#8b8376]">
            DRESSCODE STUDIO
          </p>

          <h1 className="mt-3 text-4xl font-semibold">
            Outfit Builder
          </h1>

          <p className="mt-3 text-[#777166]">
            Mix your wardrobe pieces and create your own looks.
          </p>
        </header>

        {pageError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p className="font-semibold">Outfit loading error:</p>
            <p className="mt-2 break-words">{pageError}</p>

            <button
              onClick={() => {
                setLoading(true);
                loadData();
              }}
              className="mt-4 underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="mt-12 rounded-2xl border border-[#e5e0d7] bg-white p-7">
          <h2 className="text-2xl font-semibold">
            Create a new outfit
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm">
                Outfit name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunday brunch look"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">
                Occasion
              </label>

              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option>Casual</option>
                <option>College</option>
                <option>Work</option>
                <option>Party</option>
                <option>Date night</option>
                <option>Travel</option>
                <option>Formal</option>
                <option>Festive</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm">
              Notes (optional)
            </label>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add styling notes..."
              className="w-full rounded-lg border p-3"
              rows={3}
            />
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-semibold">
              Select clothing items
            </h3>

            <p className="mt-1 text-sm text-[#777166]">
              Selected: {selectedItems.length} items
            </p>

            {clothes.length === 0 ? (
              <p className="mt-5 text-sm text-[#777166]">
                Your wardrobe is empty. Add clothes before creating an outfit.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {clothes.map((item) => {
                  const selected = selectedItems.includes(item.id);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className={`overflow-hidden rounded-xl border-2 text-left transition ${
                        selected
                          ? "border-[#292722] bg-[#f1eee8]"
                          : "border-[#e5e0d7] bg-white"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-48 w-full object-cover"
                      />

                      <div className="p-3">
                        <p className="font-medium">{item.name}</p>

                        <p className="mt-1 text-xs text-[#777166]">
                          {item.category} · {item.color}
                        </p>

                        <p className="mt-2 text-xs font-semibold">
                          {selected ? "Selected" : "Select item"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={saveOutfit}
            disabled={saving || clothes.length === 0}
            className="mt-8 rounded-full bg-[#292722] px-8 py-3 text-white transition hover:bg-[#514d43] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save outfit"}
          </button>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-semibold">
            My saved outfits
          </h2>

          {outfits.length === 0 ? (
            <p className="mt-5 text-[#777166]">
              No saved outfits yet. Create your first look above.
            </p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {outfits.map((outfit) => (
                <article
                  key={outfit.id}
                  className="overflow-hidden rounded-2xl border border-[#e5e0d7] bg-white"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {outfit.items.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.image}
                        alt={item.name}
                        className="h-44 w-full object-cover"
                      />
                    ))}
                  </div>

                  <div className="p-5">
                    <h3 className="text-xl font-semibold">
                      {outfit.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#777166]">
                      {outfit.occasion}
                    </p>

                    {outfit.notes && (
                      <p className="mt-3 text-sm">
                        {outfit.notes}
                      </p>
                    )}

                    <p className="mt-3 text-xs text-[#777166]">
                      {outfit.items.length} clothing items
                    </p>

                    <button
                      onClick={() => deleteOutfit(outfit.id)}
                      className="mt-4 rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Delete outfit
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
