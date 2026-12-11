
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

type ClothingItem = {
  id: string;
  name: string;
  category: string;
  image: string;
  color: string;
  season: string;
};

type Analysis = {
  name: string;
  category: string;
  color: string;
  season: string;
  pattern: string;
  style: string;
  description: string;
};

export default function AddClothing({
  onAdd,
}: {
  onAdd: (item: ClothingItem) => void | Promise<void>;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Tops");
  const [color, setColor] = useState("Black");
  const [season, setSeason] = useState("All seasons");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = async () => {
      const dataUrl = reader.result as string;
      setImage(dataUrl);
      setAnalysis(null);
      setAnalyzing(true);

      try {
        const base64 = dataUrl.split(",")[1];

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          throw new Error("Please log in again to analyse clothing.");
        }

        const response = await fetch("/api/analyze-clothing", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            image: base64,
            mimeType: file.type,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Image analysis failed.");
        }

        const result: Analysis = data.analysis;

        setAnalysis(result);
        setName(result.name || "");

        setCategory(
          ["Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Accessories"]
            .includes(result.category)
            ? result.category
            : "Tops"
        );

        setColor(result.color || "Other");

        const detectedSeason = result.season?.toLowerCase();

        if (detectedSeason === "summer") setSeason("Summer");
        else if (detectedSeason === "winter") setSeason("Winter");
        else if (detectedSeason === "monsoon") setSeason("Monsoon");
        else setSeason("All seasons");

      } catch (error) {
        alert(
          error instanceof Error
            ? error.message
            : "Could not analyse the image."
        );
      } finally {
        setAnalyzing(false);
      }
    };

    reader.onerror = () => {
      alert("Could not read this image. Please try another one.");
    };

    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !image) {
      alert("Please enter a name and upload a photo.");
      return;
    }

    setLoading(true);

    try {
      await onAdd({
        id: crypto.randomUUID(),
        name: name.trim(),
        category,
        image,
        color,
        season,
      });

      setName("");
      setCategory("Tops");
      setColor("Black");
      setSeason("All seasons");
      setImage("");
      setAnalysis(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while adding your item."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 max-w-xl space-y-5 rounded-2xl border border-[#dedbd3] bg-white p-8"
    >
      <h2 className="text-2xl font-semibold">
        Add a clothing item
      </h2>

      <div>
        <label className="mb-2 block text-sm">
          Clothing photo
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageUpload}
          className="w-full text-sm"
        />
      </div>

      {image && (
        <img
          src={image}
          alt="Clothing preview"
          className="h-48 w-48 rounded-xl object-cover"
        />
      )}

      {analyzing && (
        <p className="text-sm text-[#82745f]">
          DRESSCODE AI is analysing your clothing photo...
        </p>
      )}

      {analysis && (
        <div className="rounded-xl border border-[#dedbd3] bg-[#faf9f6] p-4">
          <p className="font-medium">AI analysis complete</p>
          <p className="mt-2 text-sm text-gray-600">
            Pattern: {analysis.pattern}
          </p>
          <p className="text-sm text-gray-600">
            Style: {analysis.style}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            {analysis.description}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            You can edit the detected details below.
          </p>
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm">
          Clothing name
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. White linen shirt"
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border p-3"
        >
          <option>Tops</option>
          <option>Bottoms</option>
          <option>Dresses</option>
          <option>Outerwear</option>
          <option>Shoes</option>
          <option>Accessories</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm">Colour</label>
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-full rounded-lg border p-3"
        >
          <option>Black</option>
          <option>White</option>
          <option>Beige</option>
          <option>Brown</option>
          <option>Blue</option>
          <option>Green</option>
          <option>Pink</option>
          <option>Red</option>
          <option>Yellow</option>
          <option>Grey</option>
          <option>Other</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm">Season</label>
        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className="w-full rounded-lg border p-3"
        >
          <option>All seasons</option>
          <option>Summer</option>
          <option>Winter</option>
          <option>Monsoon</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading || analyzing}
        className="rounded-full bg-[#292722] px-7 py-3 text-white transition hover:bg-[#514d43] disabled:opacity-50"
      >
        {loading
          ? "Uploading..."
          : analyzing
          ? "Analysing..."
          : "Add to wardrobe"}
      </button>
    </form>
  );
}
