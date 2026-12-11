
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type DashboardStats = {
  wardrobe: number;
  outfits: number;
  plans: number;
  wishlist: number;
};

export default function Dashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    wardrobe: 0,
    outfits: 0,
    plans: 0,
    wishlist: 0,
  });

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const userId = session.user.id;

      const [wardrobe, outfits, plans, wishlist] = await Promise.all([
        supabase
          .from("wardrobe_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),

        supabase
          .from("outfits")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),

        supabase
          .from("outfit_plans")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),

        supabase
          .from("wishlist_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),
      ]);

      setStats({
        wardrobe: wardrobe.count ?? 0,
        outfits: outfits.count ?? 0,
        plans: plans.count ?? 0,
        wishlist: wishlist.count ?? 0,
      });

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  const sections = [
    {
      title: "Your Wardrobe",
      description: "Explore and organise your clothing collection.",
      count: stats.wardrobe,
      label: "ITEMS",
      href: "/wardrobe",
    },
    {
      title: "Saved Outfits",
      description: "All your favourite outfit combinations.",
      count: stats.outfits,
      label: "OUTFITS",
      href: "/outfits",
    },
    {
      title: "Outfit Planner",
      description: "Keep track of what you plan to wear.",
      count: stats.plans,
      label: "PLANS",
      href: "/planner",
    },
    {
      title: "Your Wishlist",
      description: "Pieces you would love to add to your wardrobe.",
      count: stats.wishlist,
      label: "SAVED PIECES",
      href: "/wishlist",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F6F1] px-6 py-12 text-[#292722] md:px-16">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs tracking-[0.3em] text-[#9B8F7B]">
          YOUR PERSONAL SPACE
        </p>

        <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-5xl md:text-7xl">
              Your Dashboard.
            </h1>
            <p className="mt-4 text-sm text-[#777168]">
              Everything about your personal style, in one place.
            </p>
          </div>

          <a
            href="/wardrobe"
            className="w-fit rounded-full bg-[#292722] px-7 py-3 text-sm text-white transition hover:bg-[#514C42]"
          >
            Explore Wardrobe →
          </a>
        </div>

        <div className="my-12 h-px bg-[#DED9D0]" />

        {/* PERSONAL SETUP */}
        <section className="mb-12 rounded-2xl border border-[#E4DED4] bg-[#FDFCF9] p-8 md:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-xs tracking-[0.25em] text-[#9B8F7B]">
                MAKE DRESSCODE YOURS
              </p>

              <h2 className="mt-4 font-serif text-3xl md:text-4xl">
                Your style, your way.
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#777168]">
                Set up your fashion preferences, add your fit details
                and build your digital wardrobe. You can revisit this
                setup whenever you want.
              </p>
            </div>

            <a
              href="/onboarding"
              className="w-fit shrink-0 rounded-full border border-[#292722] px-7 py-3 text-sm transition hover:bg-[#292722] hover:text-white"
            >
              Start / Restart Setup →
            </a>
          </div>
        </section>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Your Overview</h2>
          <span className="text-xs tracking-widest text-[#9B8F7B]">
            PERSONAL COLLECTION
          </span>
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-[#777168]">
            Loading your dashboard...
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((section) => (
              <a
                key={section.title}
                href={section.href}
                className="group rounded-2xl border border-[#E4DED4] bg-[#FDFCF9] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <p className="text-xs tracking-[0.2em] text-[#9B8F7B]">
                  {section.label}
                </p>

                <p className="mt-6 font-serif text-5xl">
                  {section.count}
                </p>

                <h3 className="mt-5 font-serif text-xl">
                  {section.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#777168]">
                  {section.description}
                </p>

                <p className="mt-7 text-xs tracking-widest transition group-hover:translate-x-1">
                  EXPLORE →
                </p>
              </a>
            ))}
          </div>
        )}

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          <a
            href="/stylist"
            className="rounded-2xl bg-[#EAE5DC] p-9 transition hover:bg-[#E2DBD0]"
          >
            <p className="text-xs tracking-[0.2em] text-[#8D806D]">
              YOUR PERSONAL STYLIST
            </p>
            <h2 className="mt-4 font-serif text-3xl">
              Need outfit advice?
            </h2>
            <p className="mt-3 text-sm text-[#777168]">
              Get personalised styling suggestions from your AI Stylist.
            </p>
            <p className="mt-7 text-xs tracking-widest">
              MEET YOUR STYLIST →
            </p>
          </a>

          <a
            href="/shopping-assistant"
            className="rounded-2xl bg-[#EAE5DC] p-9 transition hover:bg-[#E2DBD0]"
          >
            <p className="text-xs tracking-[0.2em] text-[#8D806D]">
              SHOP WITH PURPOSE
            </p>
            <h2 className="mt-4 font-serif text-3xl">
              Discover what you need.
            </h2>
            <p className="mt-3 text-sm text-[#777168]">
              Find wardrobe gaps and discover pieces that complement your style.
            </p>
            <p className="mt-7 text-xs tracking-widest">
              EXPLORE SHOPPING ASSISTANT →
            </p>
          </a>
        </div>
      </div>
    </main>
  );
}
