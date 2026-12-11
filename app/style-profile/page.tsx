
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const aesthetics = [
  "Minimalist",
  "Old Money",
  "Streetwear",
  "Casual Chic",
  "Coquette",
  "Dark Academia",
  "Bohemian",
  "Classic",
  "Y2K",
  "Sporty",
];

const colours = [
  "Black", "White", "Beige", "Brown", "Grey",
  "Blue", "Navy", "Pink", "Red", "Green",
  "Purple", "Yellow",
];

const styles = [
  "Oversized",
  "Fitted",
  "Layered",
  "Monochrome",
  "Formal",
  "Casual",
  "Ethnic Fusion",
  "Vintage",
];

export default function StyleProfilePage() {
  const router = useRouter();

  const [preferredAesthetics, setPreferredAesthetics] = useState<string[]>([]);
  const [favouriteColours, setFavouriteColours] = useState<string[]>([]);
  const [dislikedColours, setDislikedColours] = useState<string[]>([]);
  const [preferredStyles, setPreferredStyles] = useState<string[]>([]);
  const [comfort, setComfort] = useState("Balanced");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("style_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else if (data) {
        setPreferredAesthetics(data.preferred_aesthetics || []);
        setFavouriteColours(data.favourite_colours || []);
        setDislikedColours(data.disliked_colours || []);
        setPreferredStyles(data.preferred_styles || []);
        setComfort(data.comfort_preference || "Balanced");
        setNotes(data.additional_notes || "");
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function toggleItem(
    item: string,
    list: string[],
    setter: (value: string[]) => void
  ) {
    setter(
      list.includes(item)
        ? list.filter((value) => value !== item)
        : [...list, item]
    );
  }

  async function saveProfile() {
    setSaving(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    const { error } = await supabase
      .from("style_preferences")
      .upsert(
        {
          user_id: user.id,
          preferred_aesthetics: preferredAesthetics,
          favourite_colours: favouriteColours,
          disliked_colours: dislikedColours,
          preferred_styles: preferredStyles,
          comfort_preference: comfort,
          additional_notes: notes,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    setSaving(false);

    if (error) {
      setMessage("Could not save: " + error.message);
    } else {
      setMessage("Your style profile has been saved!");
    }
  }

  const selectionButton = (
    item: string,
    selected: boolean,
    onClick: () => void
  ) => (
    <button
      key={item}
      type="button"
      onClick={onClick}
      className={`rounded-full border px-5 py-2.5 text-sm transition ${
        selected
          ? "border-[#292722] bg-[#292722] text-white"
          : "border-[#dedbd3] bg-white text-[#514d43] hover:border-[#292722]"
      }`}
    >
      {item}
    </button>
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] p-10 text-center">
        Loading your style profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12 text-[#292722]">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => router.push("/wardrobe")}
          className="mb-8 text-sm text-[#777267] hover:text-black"
        >
          ← Back to Wardrobe
        </button>

        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9b8c72]">
          DRESSCODE / YOUR IDENTITY
        </p>

        <h1 className="font-serif text-5xl">Your Style Profile</h1>

        <p className="mt-4 max-w-xl text-[#777267]">
          Tell us what you love wearing. DRESSCODE will use these preferences
          to understand your personal style and make better recommendations.
        </p>

        <section className="mt-12 space-y-12">

          <div>
            <h2 className="mb-2 font-serif text-2xl">
              What aesthetics do you love?
            </h2>
            <p className="mb-5 text-sm text-[#888276]">
              Select as many as you like.
            </p>
            <div className="flex flex-wrap gap-3">
              {aesthetics.map((item) =>
                selectionButton(
                  item,
                  preferredAesthetics.includes(item),
                  () => toggleItem(item, preferredAesthetics, setPreferredAesthetics)
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-2 font-serif text-2xl">
              Your favourite colours
            </h2>
            <p className="mb-5 text-sm text-[#888276]">
              Colours you enjoy wearing.
            </p>
            <div className="flex flex-wrap gap-3">
              {colours.map((item) =>
                selectionButton(
                  item,
                  favouriteColours.includes(item),
                  () => toggleItem(item, favouriteColours, setFavouriteColours)
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-2 font-serif text-2xl">
              Colours you avoid
            </h2>
            <p className="mb-5 text-sm text-[#888276]">
              Help us avoid suggesting colours you dislike.
            </p>
            <div className="flex flex-wrap gap-3">
              {colours.map((item) =>
                selectionButton(
                  item,
                  dislikedColours.includes(item),
                  () => toggleItem(item, dislikedColours, setDislikedColours)
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-2 font-serif text-2xl">
              How do you like your clothes?
            </h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {styles.map((item) =>
                selectionButton(
                  item,
                  preferredStyles.includes(item),
                  () => toggleItem(item, preferredStyles, setPreferredStyles)
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-serif text-2xl">
              Your comfort preference
            </h2>
            <div className="flex flex-wrap gap-3">
              {["Comfort First", "Balanced", "Style First"].map((item) =>
                selectionButton(
                  item,
                  comfort === item,
                  () => setComfort(item)
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-2xl">
              Anything else we should know?
            </h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Example: I love simple outfits, avoid uncomfortable footwear, and prefer outfits that can be worn to college..."
              rows={5}
              className="w-full rounded-2xl border border-[#dedbd3] bg-white p-5 text-sm outline-none focus:border-[#9b8c72]"
            />
          </div>

          <div className="border-t border-[#e5e1d9] pt-8">
            <button
              onClick={saveProfile}
              disabled={saving}
              className="rounded-full bg-[#292722] px-9 py-4 text-sm text-white transition hover:bg-[#514d43] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save My Style Profile"}
            </button>

            {message && (
              <p className="mt-4 text-sm text-[#777267]">{message}</p>
            )}
          </div>

        </section>
      </div>
    </main>
  );
}
