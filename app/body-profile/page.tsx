
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const bodyShapes = [
  "Hourglass",
  "Pear",
  "Apple",
  "Rectangle",
  "Inverted Triangle",
  "Not sure",
];

const fits = [
  "Relaxed",
  "Regular",
  "Oversized",
  "Fitted",
  "A mix of everything",
];

const silhouettes = [
  "High-waisted",
  "Straight-leg",
  "Wide-leg",
  "A-line",
  "Fitted tops",
  "Oversized tops",
  "Cropped styles",
  "Flowy silhouettes",
  "Structured clothing",
  "Layered outfits",
];

export default function BodyProfilePage() {
  const router = useRouter();

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyShape, setBodyShape] = useState("Not sure");

  const [shoulder, setShoulder] = useState("");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");

  const [preferredFit, setPreferredFit] = useState(
    "A mix of everything"
  );

  const [selectedSilhouettes, setSelectedSilhouettes] =
    useState<string[]>([]);

  const [highlight, setHighlight] = useState("");
  const [dislikes, setDislikes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("body_profiles")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (error) {
        console.error(error);
        setMessage("Could not load your profile.");
      }

      if (data) {
        setHeight(data.height_cm?.toString() || "");
        setWeight(data.weight_kg?.toString() || "");
        setBodyShape(data.body_shape || "Not sure");

        setShoulder(data.shoulder_cm?.toString() || "");
        setBust(data.bust_cm?.toString() || "");
        setWaist(data.waist_cm?.toString() || "");
        setHip(data.hip_cm?.toString() || "");

        setPreferredFit(
          data.preferred_fit || "A mix of everything"
        );

        setSelectedSilhouettes(
          data.preferred_silhouettes || []
        );

        setHighlight(data.areas_to_highlight || "");
        setDislikes(data.fit_dislikes || "");
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function toggleSilhouette(value: string) {
    setSelectedSilhouettes((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const optionalNumber = (value: string) =>
      value.trim() === "" ? null : Number(value);

    const numericFields = [
      height,
      weight,
      shoulder,
      bust,
      waist,
      hip,
    ];

    if (
      numericFields.some(
        (value) =>
          value.trim() !== "" &&
          (!Number.isFinite(Number(value)) || Number(value) <= 0)
      )
    ) {
      setMessage("Please enter valid positive measurements.");
      setSaving(false);
      return;
    }

    const profile = {
      user_id: session.user.id,
      height_cm: optionalNumber(height),
      weight_kg: optionalNumber(weight),
      body_shape: bodyShape,
      shoulder_cm: optionalNumber(shoulder),
      bust_cm: optionalNumber(bust),
      waist_cm: optionalNumber(waist),
      hip_cm: optionalNumber(hip),
      preferred_fit: preferredFit,
      preferred_silhouettes: selectedSilhouettes,
      areas_to_highlight: highlight,
      fit_dislikes: dislikes,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("body_profiles")
      .upsert(profile, { onConflict: "user_id" });

    if (error) {
      console.error(error);
      setMessage(error.message);
    } else {
      setMessage("Your Body & Fit Profile has been saved.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        Loading your profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-16">
      <div className="mx-auto max-w-3xl">

        <button
          type="button"
          onClick={() => router.back()}
          className="mb-8 text-sm text-[#777267] hover:text-black"
        >
          ← Back
        </button>

        <p className="text-xs uppercase tracking-[0.3em] text-[#a18d70]">
          DRESSCODE / PERSONALISATION
        </p>

        <h1 className="mt-4 text-4xl font-semibold text-[#292722]">
          Your Body & Fit Profile
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-7 text-[#777267]">
          Help DRESSCODE understand your proportions,
          preferred fits and personal comfort. This information
          helps us make more relevant styling recommendations.
        </p>

        <form onSubmit={handleSave} className="mt-12 space-y-10">

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              01. Basic measurements
            </h2>

            <p className="text-sm text-gray-500">
              All measurements are optional.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                label="Height (cm)"
                value={height}
                setValue={setHeight}
                placeholder="e.g. 165"
              />

              <InputField
                label="Weight (kg)"
                value={weight}
                setValue={setWeight}
                placeholder="e.g. 60"
              />
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              02. Body shape
            </h2>

            <p className="text-sm text-gray-500">
              Choose the description you identify with.
              There is no right or wrong answer.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {bodyShapes.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setBodyShape(shape)}
                  className={`rounded-xl border p-4 text-sm transition ${
                    bodyShape === shape
                      ? "border-[#292722] bg-[#292722] text-white"
                      : "border-[#dedbd3] bg-white hover:border-[#292722]"
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              03. Detailed measurements
            </h2>

            <p className="text-sm text-gray-500">
              Optional. Enter measurements in centimetres if
              you know them.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                label="Shoulder"
                value={shoulder}
                setValue={setShoulder}
                placeholder="cm"
              />

              <InputField
                label="Bust"
                value={bust}
                setValue={setBust}
                placeholder="cm"
              />

              <InputField
                label="Waist"
                value={waist}
                setValue={setWaist}
                placeholder="cm"
              />

              <InputField
                label="Hips"
                value={hip}
                setValue={setHip}
                placeholder="cm"
              />
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              04. Your fit preferences
            </h2>

            <label className="block text-sm font-medium">
              What kind of fit do you usually prefer?
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {fits.map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => setPreferredFit(fit)}
                  className={`rounded-xl border p-4 text-sm transition ${
                    preferredFit === fit
                      ? "border-[#292722] bg-[#292722] text-white"
                      : "border-[#dedbd3] bg-white hover:border-[#292722]"
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              05. Preferred silhouettes
            </h2>

            <p className="text-sm text-gray-500">
              Select as many as you like.
            </p>

            <div className="flex flex-wrap gap-3">
              {silhouettes.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleSilhouette(style)}
                  className={`rounded-full border px-5 py-3 text-sm transition ${
                    selectedSilhouettes.includes(style)
                      ? "border-[#292722] bg-[#292722] text-white"
                      : "border-[#dedbd3] bg-white hover:border-[#292722]"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-xl font-semibold">
              06. Personal styling preferences
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium">
                What would you like your outfits to highlight?
              </label>
              <textarea
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                placeholder="Describe the features, proportions or styles you enjoy highlighting..."
                rows={3}
                className="w-full rounded-xl border border-[#dedbd3] bg-white p-4 text-sm outline-none focus:border-[#292722]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Are there any fits or styles you dislike?
              </label>
              <textarea
                value={dislikes}
                onChange={(e) => setDislikes(e.target.value)}
                placeholder="e.g. Very tight sleeves, low-rise jeans..."
                rows={3}
                className="w-full rounded-xl border border-[#dedbd3] bg-white p-4 text-sm outline-none focus:border-[#292722]"
              />
            </div>
          </section>

          <div className="border-t border-[#dedbd3] pt-6">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#292722] px-9 py-4 text-sm text-white transition hover:bg-[#514d43] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save my profile"}
            </button>

            {message && (
              <p className="mt-4 text-sm text-[#777267]">
                {message}
              </p>
            )}
          </div>

        </form>
      </div>
    </main>
  );
}

function InputField({
  label,
  value,
  setValue,
  placeholder,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#dedbd3] bg-white p-4 text-sm outline-none focus:border-[#292722]"
      />
    </div>
  );
}
