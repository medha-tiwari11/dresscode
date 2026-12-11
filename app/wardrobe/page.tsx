
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AddClothing from "@/components/AddClothing";
import { supabase } from "@/lib/supabase";

type ClothingItem = {
  id: string;
  name: string;
  category: string;
  image: string;
  color: string;
  season: string;
};

type DatabaseItem = {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  color: string | null;
  season: string | null;
};

const STORAGE_KEY = "dresscode-wardrobe";

const categories = [
  "All",
  "Tops",
  "Bottoms",
  "Dresses",
  "Outerwear",
  "Shoes",
  "Accessories",
];

const colors = [
  "Black",
  "White",
  "Beige",
  "Brown",
  "Blue",
  "Green",
  "Pink",
  "Red",
  "Yellow",
  "Grey",
  "Other",
];

const seasons = [
  "All seasons",
  "Summer",
  "Winter",
  "Monsoon",
];

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null) {
    const details = error as Record<string, unknown>;

    const message = [
      details.message,
      details.details,
      details.hint,
      details.code,
    ]
      .filter(Boolean)
      .join(" | ");

    if (message) return message;

    try {
      return JSON.stringify(error);
    } catch {
      return "An unknown error occurred.";
    }
  }

  return String(error);
}

export default function WardrobePage() {
  const router = useRouter();
  async function handleLogout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  router.replace("/login");
}

  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pageError, setPageError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("Tops");
  const [editColor, setEditColor] = useState("Black");
  const [editSeason, setEditSeason] = useState("All seasons");

  // Upload an image to Supabase Storage.
  async function uploadImage(
    image: string,
    userId: string,
    itemId: string
  ): Promise<string> {
    const response = await fetch(image);
    const blob = await response.blob();

    const extension = blob.type.split("/")[1] || "jpg";
    const path = `${userId}/${itemId}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("wardrobe-images")
      .upload(path, blob, {
        contentType: blob.type,
        upsert: false,
      });

    if (error) throw error;

    return path;
  }

  // Get a temporary URL for a private image.
  async function getImageUrl(path: string | null): Promise<string> {
    if (!path) return "";

    const { data, error } = await supabase.storage
      .from("wardrobe-images")
      .createSignedUrl(path, 3600);

    if (error) throw error;

    return data.signedUrl;
  }

  // Migrate old browser-saved wardrobe items.
  async function migrateOldWardrobe(userId: string) {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    let oldClothes: ClothingItem[];

    try {
      oldClothes = JSON.parse(saved);
    } catch {
      throw new Error("Your original wardrobe data could not be read.");
    }

    if (!Array.isArray(oldClothes)) {
      throw new Error("Your saved wardrobe has an unexpected format.");
    }

    for (let index = 0; index < oldClothes.length; index++) {
      const item = oldClothes[index];

      // Check if this item already exists for this user.
      const { data: existing, error: checkError } = await supabase
        .from("wardrobe_items")
        .select("id")
        .eq("id", item.id)
        .eq("user_id", userId)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) continue;

      let newId = item.id;
      let imagePath = "";

      // Upload the original image.
      imagePath = await uploadImage(item.image, userId, newId);

      const insertItem = async (id: string, path: string) => {
        return await supabase
          .from("wardrobe_items")
          .insert({
            id,
            user_id: userId,
            name: item.name,
            category: item.category,
            image_url: path,
            color: item.color || "Black",
            season: item.season || "All seasons",
          });
      };

      let { error: insertError } = await insertItem(newId, imagePath);

      // Handle a primary-key conflict by generating a new ID.
      if (insertError?.code === "23505") {
        await supabase.storage
          .from("wardrobe-images")
          .remove([imagePath]);

        newId = crypto.randomUUID();

        imagePath = await uploadImage(item.image, userId, newId);

        const retry = await insertItem(newId, imagePath);
        insertError = retry.error;
      }

      if (insertError) {
        await supabase.storage
          .from("wardrobe-images")
          .remove([imagePath]);

        throw insertError;
      }

      // Update the local backup only if the ID changed.
      if (newId !== item.id) {
        oldClothes[index] = {
          ...item,
          id: newId,
        };

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(oldClothes)
        );
      }
    }

    // Verify that every old item exists in the database.
    if (oldClothes.length > 0) {
      const ids = [...new Set(oldClothes.map((item) => item.id))];

      const { data, error } = await supabase
        .from("wardrobe_items")
        .select("id")
        .eq("user_id", userId)
        .in("id", ids);

      if (error) throw error;

      if (!data || data.length !== ids.length) {
        throw new Error("Not all clothing items could be migrated.");
      }
    }

    // The original localStorage backup is intentionally preserved.
  }

  // Load the logged-in user's wardrobe.
  async function loadWardrobe() {
    setPageError("");
    setLoaded(false);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        router.replace("/login");
        return;
      }

      const userId = authData.user.id;

      await migrateOldWardrobe(userId);

      const { data, error } = await supabase
        .from("wardrobe_items")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedClothes = await Promise.all(
        ((data || []) as DatabaseItem[]).map(async (item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          image: await getImageUrl(item.image_url),
          color: item.color || "Black",
          season: item.season || "All seasons",
        }))
      );

      setClothes(formattedClothes);
    } catch (error) {
      console.error("Wardrobe loading error:", error);
      setPageError(getErrorMessage(error));
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    loadWardrobe();
  }, []);

  // Add a new clothing item.
  async function addClothing(item: ClothingItem) {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) {
      router.replace("/login");
      throw new Error("Please log in again.");
    }

    const userId = authData.user.id;

    const imagePath = await uploadImage(
      item.image,
      userId,
      item.id
    );

    const { error } = await supabase
      .from("wardrobe_items")
      .insert({
        id: item.id,
        user_id: userId,
        name: item.name,
        category: item.category,
        image_url: imagePath,
        color: item.color,
        season: item.season,
      });

    if (error) {
      await supabase.storage
        .from("wardrobe-images")
        .remove([imagePath]);

      throw error;
    }

    const signedImage = await getImageUrl(imagePath);

    setClothes((previous) => [
      { ...item, image: signedImage },
      ...previous,
    ]);
  }

  // Delete a clothing item.
  async function deleteClothing(id: string) {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError) {
      alert(getErrorMessage(authError));
      return;
    }

    if (!authData.user) {
      router.replace("/login");
      return;
    }

    const { data, error } = await supabase
      .from("wardrobe_items")
      .delete()
      .eq("id", id)
      .eq("user_id", authData.user.id)
      .select("image_url");

    if (error) {
      alert(getErrorMessage(error));
      return;
    }

    if (data?.[0]?.image_url) {
      const { error: storageError } = await supabase.storage
        .from("wardrobe-images")
        .remove([data[0].image_url]);

      if (storageError) {
        console.error("Image deletion error:", storageError);
      }
    }

    setClothes((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  // Start editing an item.
  function startEditing(item: ClothingItem) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditColor(item.color);
    setEditSeason(item.season);
  }

  // Save edited details.
  async function saveEdit() {
    if (!editName.trim()) {
      alert("Please enter a clothing name.");
      return;
    }

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError) {
      alert(getErrorMessage(authError));
      return;
    }

    if (!authData.user) {
      router.replace("/login");
      return;
    }

    const { error } = await supabase
      .from("wardrobe_items")
      .update({
        name: editName.trim(),
        category: editCategory,
        color: editColor,
        season: editSeason,
      })
      .eq("id", editingId!)
      .eq("user_id", authData.user.id);

    if (error) {
      alert(getErrorMessage(error));
      return;
    }

    setClothes((previous) =>
      previous.map((item) =>
        item.id === editingId
          ? {
              ...item,
              name: editName.trim(),
              category: editCategory,
              color: editColor,
              season: editSeason,
            }
          : item
      )
    );

    setEditingId(null);
  }

  const filteredClothes = clothes.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const categoryCounts = categories.slice(1).map((category) => ({
    name: category,
    count: clothes.filter((item) => item.category === category).length,
  }));

  const colorCounts = colors.map((color) => ({
    name: color,
    count: clothes.filter((item) => item.color === color).length,
  }));

  const mostCommonColor =
    [...colorCounts]
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)[0]?.name || "None yet";

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#F8F6F2] p-10 text-[#292722]">
        Loading your wardrobe...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] px-6 py-12 text-[#292722]">
      <div className="mx-auto max-w-7xl">

        <div className="flex items-center justify-between">
  <a href="/" className="text-sm underline">
    Back to home
  </a>

  <button
    onClick={handleLogout}
    className="rounded-full border border-[#dedbd3] bg-white px-5 py-2 text-sm transition hover:bg-[#292722] hover:text-white"
  >
    Log out
  </button>
</div>

        <div className="mt-8">
          <p className="text-sm uppercase tracking-[0.3em] text-[#8b8376]">
            DRESSCODE
          </p>

          <h1 className="mt-3 text-4xl font-semibold">
            My Digital Wardrobe
          </h1>

          <p className="mt-3 text-[#777166]">
            Every piece you own, organised in one place.
          </p>
          <div className="mt-6">
  <a
    href="/outfits"
    className="inline-block rounded-full bg-[#292722] px-7 py-3 text-sm text-white transition hover:bg-[#514d43]"
  >
    Open Outfit Builder →
  </a>
</div>
        </div>

        {pageError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p className="font-semibold">Wardrobe error:</p>
            <p className="mt-2 break-words">{pageError}</p>

            <button
              onClick={loadWardrobe}
              className="mt-4 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* DASHBOARD */}

        <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.25em] text-[#8b8376]">
              Your wardrobe at a glance
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              Wardrobe Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-2xl bg-[#292722] p-6 text-white">
              <p className="text-sm text-[#d2cabe]">Total items</p>
              <p className="mt-4 text-4xl font-semibold">
                {clothes.length}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e0d7] bg-white p-6">
              <p className="text-sm text-[#777166]">Total categories</p>
              <p className="mt-4 text-4xl font-semibold">
                {categoryCounts.filter((item) => item.count > 0).length}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e0d7] bg-white p-6">
              <p className="text-sm text-[#777166]">Most common colour</p>
              <p className="mt-4 text-3xl font-semibold">
                {mostCommonColor}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e0d7] bg-white p-6">
              <p className="text-sm text-[#777166]">Summer collection</p>
              <p className="mt-4 text-4xl font-semibold">
                {clothes.filter(
                  (item) =>
                    item.season === "Summer" ||
                    item.season === "All seasons"
                ).length}
              </p>
            </div>

          </div>

          {/* CATEGORY BREAKDOWN */}

          <div className="mt-8 rounded-2xl border border-[#e5e0d7] bg-white p-7">
            <h3 className="text-xl font-semibold">
              Category Breakdown
            </h3>

            <div className="mt-6 space-y-5">
              {categoryCounts.map((item) => {
                const percentage = clothes.length
                  ? (item.count / clothes.length) * 100
                  : 0;

                return (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="text-[#777166]">
                        {item.count} items
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#eeeae3]">
                      <div
                        className="h-full rounded-full bg-[#8c8170] transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ADD CLOTHING */}

        <AddClothing onAdd={addClothing} />

        {/* COLLECTION */}

        <section className="mt-16">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-semibold">
                Your Collection
              </h2>

              <p className="mt-2 text-sm text-[#777166]">
                {clothes.length} items in your wardrobe
              </p>
            </div>

            <input
              type="text"
              placeholder="Search your wardrobe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full border border-[#dedbd3] bg-white px-5 py-3 outline-none"
            />
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-5 py-2 text-sm transition ${
                  selectedCategory === category
                    ? "border-[#292722] bg-[#292722] text-white"
                    : "border-[#dedbd3] bg-white hover:border-[#292722]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredClothes.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-[#cfc9bd] p-12 text-center">
              <p className="text-lg">
                No clothing items found.
              </p>

              <p className="mt-2 text-sm text-[#777166]">
                Add an item or try a different search.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredClothes.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#e5e0d7] bg-white"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-72 w-full object-cover"
                  />

                  <div className="space-y-3 p-5">
                    {editingId === item.id ? (
                      <>
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full rounded-lg border p-2"
                        />

                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="w-full rounded-lg border p-2"
                        >
                          {categories.slice(1).map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                        </select>

                        <select
                          value={editColor}
                          onChange={(e) => setEditColor(e.target.value)}
                          className="w-full rounded-lg border p-2"
                        >
                          {colors.map((color) => (
                            <option key={color}>{color}</option>
                          ))}
                        </select>

                        <select
                          value={editSeason}
                          onChange={(e) => setEditSeason(e.target.value)}
                          className="w-full rounded-lg border p-2"
                        >
                          {seasons.map((season) => (
                            <option key={season}>{season}</option>
                          ))}
                        </select>

                        <div className="flex gap-2">
                          <button
                            onClick={saveEdit}
                            className="rounded-full bg-[#292722] px-4 py-2 text-sm text-white"
                          >
                            Save changes
                          </button>

                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-full border px-4 py-2 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="text-xl font-medium">
                          {item.name}
                        </h3>

                        <p className="text-sm text-[#777166]">
                          {item.category} · {item.color} · {item.season}
                        </p>

                        <div className="flex gap-3 pt-2">
                          <button
                            onClick={() => startEditing(item)}
                            className="rounded-full border border-[#dedbd3] px-4 py-2 text-sm hover:bg-[#F8F6F2]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteClothing(item.id)}
                            className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
