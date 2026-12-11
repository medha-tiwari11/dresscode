
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Outfit = {
  id: string;
  name: string;
  occasion: string | null;
  notes: string | null;
};

type Plan = {
  id: string;
  outfit_id: string;
  planned_date: string;
  event_name: string | null;
  notes: string | null;
};

export default function PlannerPage() {
  const router = useRouter();

  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedOutfit, setSelectedOutfit] = useState("");
  const [plannedDate, setPlannedDate] = useState("");
  const [eventName, setEventName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPlanner();
  }, []);

  async function loadPlanner() {
    setLoading(true);
    setError("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    const [outfitResult, planResult] = await Promise.all([
      supabase
        .from("outfits")
        .select("id, name, occasion, notes")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("outfit_plans")
        .select("*")
        .eq("user_id", session.user.id)
        .order("planned_date", { ascending: true }),
    ]);

    if (outfitResult.error || planResult.error) {
      setError("Could not load your planner.");
    } else {
      setOutfits(outfitResult.data || []);
      setPlans(planResult.data || []);
    }

    setLoading(false);
  }

  async function savePlan() {
    if (!selectedOutfit || !plannedDate) {
      setError("Please select an outfit and a date.");
      return;
    }

    setSaving(true);
    setError("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("outfit_plans").insert({
      user_id: session.user.id,
      outfit_id: selectedOutfit,
      planned_date: plannedDate,
      event_name: eventName.trim() || null,
      notes: notes.trim() || null,
    });

    if (error) {
      setError(error.message);
    } else {
      setSelectedOutfit("");
      setEventName("");
      setNotes("");
      await loadPlanner();
    }

    setSaving(false);
  }

  async function deletePlan(id: string) {
    const { error } = await supabase
      .from("outfit_plans")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setPlans((previous) =>
      previous.filter((plan) => plan.id !== id)
    );
  }

  function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  }

  function getOutfitName(id: string) {
    return outfits.find((outfit) => outfit.id === id)?.name ||
      "Outfit unavailable";
  }

  const groupedPlans = plans.reduce<Record<string, Plan[]>>(
    (groups, plan) => {
      if (!groups[plan.planned_date]) {
        groups[plan.planned_date] = [];
      }

      groups[plan.planned_date].push(plan);
      return groups;
    },
    {}
  );

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-5 py-12 text-[#292722]">
      <div className="mx-auto max-w-5xl">
        <a
          href="/wardrobe"
          className="text-sm text-[#777267] hover:text-black"
        >
          ← Back to Wardrobe
        </a>

        <header className="mt-10 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#9a8e79]">
            DRESSCODE / YOUR PERSONAL CALENDAR
          </p>

          <h1 className="mt-4 font-serif text-4xl md:text-5xl">
            Outfit Planner
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#777267]">
            Plan your looks ahead of time. Never wonder what to wear
            again.
          </p>
        </header>

        {loading ? (
          <p className="mt-16 text-center text-sm text-[#777267]">
            Loading your planner...
          </p>
        ) : (
          <>
            <section className="mx-auto mt-12 max-w-2xl rounded-3xl border border-[#e8e3d9] bg-white p-7 shadow-sm md:p-10">
              <h2 className="font-serif text-2xl">
                Plan a new outfit
              </h2>

              <label className="mt-7 block text-sm font-medium">
                Choose a saved outfit
              </label>

              <select
                value={selectedOutfit}
                onChange={(e) => setSelectedOutfit(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
              >
                <option value="">Select an outfit</option>
                {outfits.map((outfit) => (
                  <option key={outfit.id} value={outfit.id}>
                    {outfit.name}
                    {outfit.occasion ? ` — ${outfit.occasion}` : ""}
                  </option>
                ))}
              </select>

              <label className="mt-6 block text-sm font-medium">
                When are you wearing it?
              </label>

              <input
                type="date"
                value={plannedDate}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(e) => setPlannedDate(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
              />

              <label className="mt-6 block text-sm font-medium">
                What's the occasion?
              </label>

              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="College, birthday, dinner..."
                className="mt-2 w-full rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
              />

              <label className="mt-6 block text-sm font-medium">
                Additional notes
              </label>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Accessories, shoes, things to remember..."
                rows={3}
                className="mt-2 w-full resize-none rounded-xl border border-[#e5e0d7] bg-[#faf9f6] p-3 text-sm outline-none"
              />

              <button
                onClick={savePlan}
                disabled={saving || outfits.length === 0}
                className="mt-6 w-full rounded-full bg-[#292722] px-6 py-4 text-sm text-white transition hover:bg-[#514d43] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Add to My Planner"}
              </button>

              {outfits.length === 0 && (
                <p className="mt-3 text-center text-xs text-[#928a7e]">
                  Save an outfit in your Outfit Builder first.
                </p>
              )}

              {error && (
                <p className="mt-4 text-center text-sm text-red-600">
                  {error}
                </p>
              )}
            </section>

            <section className="mt-16">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[#9a8e79]">
                    YOUR UPCOMING LOOKS
                  </p>
                  <h2 className="mt-2 font-serif text-3xl">
                    My Schedule
                  </h2>
                </div>

                <span className="text-sm text-[#777267]">
                  {plans.length} planned
                </span>
              </div>

              {plans.length === 0 ? (
                <div className="mt-8 rounded-3xl border border-dashed border-[#d8d1c5] p-12 text-center">
                  <h3 className="font-serif text-xl">
                    Your calendar is waiting.
                  </h3>
                  <p className="mt-2 text-sm text-[#777267]">
                    Add your first outfit plan above.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-8">
                  {Object.entries(groupedPlans)
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([date, datePlans]) => (
                      <div key={date}>
                        <h3 className="mb-4 font-serif text-xl">
                          {formatDate(date)}
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                          {datePlans.map((plan) => (
                            <article
                              key={plan.id}
                              className="rounded-2xl border border-[#e8e3d9] bg-white p-6"
                            >
                              <p className="text-xs uppercase tracking-widest text-[#a08f72]">
                                {plan.event_name || "PLANNED OUTFIT"}
                              </p>

                              <h4 className="mt-3 font-serif text-2xl">
                                {getOutfitName(plan.outfit_id)}
                              </h4>

                              {plan.notes && (
                                <p className="mt-3 text-sm leading-6 text-[#777267]">
                                  {plan.notes}
                                </p>
                              )}

                              <button
                                onClick={() => deletePlan(plan.id)}
                                className="mt-5 text-xs text-red-600 hover:underline"
                              >
                                Remove from planner
                              </button>
                            </article>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
