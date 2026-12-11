
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type WishlistItem = {
  id: string;
  name: string;
  category: string | null;
  color: string | null;
  price: number | null;
  image_url: string | null;
  product_url: string | null;
  notes: string | null;
};

const emptyForm = {
  name: "",
  category: "",
  color: "",
  price: "",
  image_url: "",
  product_url: "",
  notes: "",
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadWishlist() {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    const { data, error } = await supabase
      .from("wishlist_items")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setItems((data || []) as WishlistItem[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadWishlist();
  }, []);

  function updateForm(field: string, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setMessage("Please log in first.");
      setSaving(false);
      return;
    }

    const itemData = {
      name: form.name.trim(),
      category: form.category || null,
      color: form.color || null,
      price: form.price ? Number(form.price) : null,
      image_url: form.image_url || null,
      product_url: form.product_url || null,
      notes: form.notes || null,
    };

    const result = editingId
      ? await supabase
          .from("wishlist_items")
          .update(itemData)
          .eq("id", editingId)
          .eq("user_id", userData.user.id)
      : await supabase.from("wishlist_items").insert({
          ...itemData,
          user_id: userData.user.id,
        });

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(editingId ? "Wishlist item updated." : "Added to your wishlist.");
      setForm(emptyForm);
      setEditingId(null);
      await loadWishlist();
    }

    setSaving(false);
  }

  function startEditing(item: WishlistItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category || "",
      color: item.color || "",
      price: item.price?.toString() || "",
      image_url: item.image_url || "",
      product_url: item.product_url || "",
      notes: item.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteItem(id: string) {
    const confirmed = window.confirm("Remove this item from your wishlist?");
    if (!confirmed) return;

    const { error } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setItems((previous) => previous.filter((item) => item.id !== id));
      setMessage("Item removed from your wishlist.");
    }
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] px-6 py-16 text-[#292720] md:px-16">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/shopping-assistant"
          className="text-xs tracking-widest text-[#9B8068] hover:text-[#292720]"
        >
          ← SHOPPING ASSISTANT
        </Link>

        <div className="mb-14 mt-10">
          <p className="mb-4 text-xs tracking-[0.3em] text-[#A58A70]">
            YOUR PERSONAL COLLECTION
          </p>

          <h1 className="font-serif text-5xl md:text-7xl">
            The Wishlist<span className="text-[#A58A70]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#77736C]">
            Keep track of the pieces you love. Save thoughtfully, shop
            intentionally and build a wardrobe that feels like you.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          {/* ADD ITEM FORM */}
          <section className="h-fit border border-[#E5DFD6] bg-[#FCFBF8] p-7 md:p-9">
            <p className="mb-3 text-xs tracking-[0.25em] text-[#A58A70]">
              {editingId ? "EDIT YOUR ITEM" : "SAVE SOMETHING YOU LOVE"}
            </p>

            <h2 className="mb-8 font-serif text-3xl">
              {editingId ? "Update item" : "Add to wishlist"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  ITEM NAME *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                  placeholder="e.g. Oversized linen shirt"
                  className="w-full border border-[#DED9D0] bg-transparent px-4 py-3 text-sm outline-none focus:border-[#A58A70]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs tracking-wider">
                    CATEGORY
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className="w-full border border-[#DED9D0] bg-[#FCFBF8] px-3 py-3 text-sm outline-none"
                  >
                    <option value="">Select</option>
                    <option>Tops</option>
                    <option>Bottoms</option>
                    <option>Dresses</option>
                    <option>Outerwear</option>
                    <option>Shoes</option>
                    <option>Accessories</option>
                    <option>Bags</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs tracking-wider">
                    COLOUR
                  </label>
                  <input
                    value={form.color}
                    onChange={(e) => updateForm("color", e.target.value)}
                    placeholder="e.g. Beige"
                    className="w-full border border-[#DED9D0] bg-transparent px-3 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  PRICE (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateForm("price", e.target.value)}
                  placeholder="Expected price"
                  className="w-full border border-[#DED9D0] bg-transparent px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  IMAGE URL
                </label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => updateForm("image_url", e.target.value)}
                  placeholder="Paste an image link"
                  className="w-full border border-[#DED9D0] bg-transparent px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  PRODUCT LINK
                </label>
                <input
                  type="url"
                  value={form.product_url}
                  onChange={(e) => updateForm("product_url", e.target.value)}
                  placeholder="Paste shopping link"
                  className="w-full border border-[#DED9D0] bg-transparent px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  NOTES
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateForm("notes", e.target.value)}
                  placeholder="Why do you want this piece?"
                  className="w-full resize-none border border-[#DED9D0] bg-transparent px-4 py-3 text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#292720] px-6 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#756653] disabled:opacity-50"
              >
                {saving
                  ? "SAVING..."
                  : editingId
                    ? "UPDATE ITEM"
                    : "ADD TO WISHLIST"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="w-full border border-[#DED9D0] px-6 py-3 text-xs tracking-widest"
                >
                  CANCEL EDITING
                </button>
              )}

              {message && (
                <p className="text-sm text-[#8B7057]">{message}</p>
              )}
            </form>
          </section>

          {/* WISHLIST ITEMS */}
          <section>
            <div className="mb-7 flex items-end justify-between border-b border-[#DED9D0] pb-5">
              <div>
                <p className="mb-2 text-xs tracking-[0.25em] text-[#A58A70]">
                  YOUR SAVED PIECES
                </p>
                <h2 className="font-serif text-3xl">Your collection</h2>
              </div>

              <span className="text-sm text-[#77736C]">
                {items.length} {items.length === 1 ? "ITEM" : "ITEMS"}
              </span>
            </div>

            {loading ? (
              <p className="py-12 text-sm text-[#77736C]">
                Loading your wishlist...
              </p>
            ) : items.length === 0 ? (
              <div className="border border-dashed border-[#CFC5B8] px-6 py-20 text-center">
                <p className="mb-4 font-serif text-3xl text-[#A58A70]">
                  Nothing saved yet.
                </p>
                <p className="text-sm leading-7 text-[#77736C]">
                  Add your first wishlist item using the form.
                  Your collection will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="shop-card overflow-hidden border border-[#E5DFD6] bg-[#FCFBF8]"
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-56 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-56 items-center justify-center bg-[#EDE7DE]">
                        <span className="font-serif text-2xl italic text-[#A58A70]">
                          DRESSCODE
                        </span>
                      </div>
                    )}

                    <div className="p-5">
                      <div className="mb-3 flex justify-between gap-3">
                        <h3 className="font-serif text-xl">{item.name}</h3>
                        {item.price !== null && (
                          <span className="whitespace-nowrap text-sm text-[#8B7057]">
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      <p className="text-xs tracking-wider text-[#A58A70]">
                        {[item.category, item.color].filter(Boolean).join(" · ") || "SAVED ITEM"}
                      </p>

                      {item.notes && (
                        <p className="mt-4 text-sm leading-6 text-[#77736C]">
                          {item.notes}
                        </p>
                      )}

                      <div className="mt-6 flex flex-wrap gap-4 border-t border-[#E5DFD6] pt-4 text-xs tracking-wider">
                        <button
                          onClick={() => startEditing(item)}
                          className="text-[#8B7057] hover:text-[#292720]"
                        >
                          EDIT
                        </button>

                        <button
                          onClick={() => deleteItem(item.id)}
                          className="text-[#A56D61] hover:text-[#292720]"
                        >
                          REMOVE
                        </button>

                        {item.product_url && (
                          <a
                            href={item.product_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto text-[#292720] hover:text-[#8B7057]"
                          >
                            VIEW PRODUCT ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
