
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Progress = {
  style: boolean;
  body: boolean;
  wardrobe: boolean;
};

const steps = [
  {
    number: "01",
    title: "Discover your style",
    description:
      "Tell DRESSCODE about your favourite aesthetics, colours and fashion preferences.",
    href: "/style-profile",
    key: "style" as const,
    action: "Set up style profile",
  },
  {
    number: "02",
    title: "Understand your fit",
    description:
      "Add your body profile, measurements and fit preferences for personalised recommendations.",
    href: "/body-profile",
    key: "body" as const,
    action: "Set up body profile",
  },
  {
    number: "03",
    title: "Build your wardrobe",
    description:
      "Add the clothes you already own and let DRESSCODE help you make the most of them.",
    href: "/wardrobe",
    key: "wardrobe" as const,
    action: "Add your clothes",
  },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<Progress>({
    style: false,
    body: false,
    wardrobe: false,
  });

  useEffect(() => {
    async function loadProgress() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const userId = session.user.id;

      const [style, body, wardrobe] = await Promise.all([
        supabase
          .from("style_preferences")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle(),

        supabase
          .from("body_profiles")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle(),

        supabase
          .from("wardrobe_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),
      ]);

      if (style.error || body.error || wardrobe.error) {
        console.error("Unable to load onboarding progress:", {
          style: style.error,
          body: body.error,
          wardrobe: wardrobe.error,
        });
      }

      setProgress({
        style: !!style.data,
        body: !!body.data,
        wardrobe: (wardrobe.count ?? 0) > 0,
      });

      setLoading(false);
    }

    loadProgress();
  }, [router]);

  const completedCount = Object.values(progress).filter(Boolean).length;
  const allCompleted = completedCount === 3;
  const percentage = (completedCount / 3) * 100;

  async function finishSetup() {
    setSaving(true);

    const { error } = await supabase.auth.updateUser({
      data: { onboarding_completed: true },
    });

    if (error) {
      alert("Unable to save your setup. Please try again.");
      setSaving(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function skipSetup() {
    setSaving(true);

    const { error } = await supabase.auth.updateUser({
      data: { onboarding_completed: true },
    });

    if (error) {
      alert("Unable to save your preference. Please try again.");
      setSaving(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] text-sm text-[#777168]">
        Preparing your personal setup...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F6F1] px-6 py-12 text-[#292722] md:px-16">
      <div className="mx-auto max-w-5xl">
        <a
          href="/"
          className="font-serif text-xl tracking-[0.12em]"
        >
          DRESSCODE.
        </a>

        <div className="mt-16 max-w-2xl">
          <p className="text-xs tracking-[0.3em] text-[#9B8F7B]">
            YOUR PERSONAL STYLE JOURNEY
          </p>

          <h1 className="mt-5 font-serif text-5xl leading-tight md:text-6xl">
            Let's make this
            <br />
            personal.
          </h1>

          <p className="mt-6 text-sm leading-7 text-[#777168]">
            A few little steps will help DRESSCODE understand your
            style, your fit and your wardrobe. You can always come
            back and update these details.
          </p>
        </div>

        {/* PROGRESS */}
        <div className="mt-12 rounded-2xl border border-[#E4DED4] bg-[#FDFCF9] p-6 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.2em] text-[#9B8F7B]">
                YOUR PROGRESS
              </p>
              <p className="mt-2 font-serif text-2xl">
                {completedCount} of 3 completed
              </p>
            </div>

            <p className="font-serif text-3xl text-[#9B8F7B]">
              {Math.round(percentage)}%
            </p>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#EAE5DC]">
            <div
              className="h-full rounded-full bg-[#9B8F7B] transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* SETUP STEPS */}
        <div className="mt-10 space-y-5">
          {steps.map((step) => {
            const completed = progress[step.key];

            return (
              <div
                key={step.key}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-[#E4DED4] bg-[#FDFCF9] p-7 transition duration-300 hover:shadow-md md:flex-row md:items-center md:p-9"
              >
                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAE5DC] font-serif text-sm text-[#8D806D]">
                    {step.number}
                  </div>

                  <div className="max-w-xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-serif text-2xl">
                        {step.title}
                      </h2>

                      {completed && (
                        <span className="rounded-full bg-[#EAEFE6] px-3 py-1 text-xs text-[#63735B]">
                          Completed
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-7 text-[#777168]">
                      {step.description}
                    </p>
                  </div>
                </div>

                <a
                  href={step.href}
                  className="w-fit shrink-0 border-b border-[#292722] pb-1 text-sm transition hover:text-[#9B8F7B]"
                >
                  {completed ? "Update details" : step.action} →
                </a>
              </div>
            );
          })}
        </div>

        {/* ACTIONS */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-[#DED9D0] pt-8 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={skipSetup}
            disabled={saving}
            className="text-sm text-[#777168] underline underline-offset-4 transition hover:text-[#292722] disabled:opacity-50"
          >
            Skip for now
          </button>

          <button
            type="button"
            onClick={finishSetup}
            disabled={!allCompleted || saving}
            className="rounded-full bg-[#292722] px-8 py-4 text-sm text-white transition hover:bg-[#514C42] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving..." : "Finish Setup →"}
          </button>
        </div>
      </div>
    </main>
  );
}
