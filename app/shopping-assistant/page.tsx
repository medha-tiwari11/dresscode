
"use client";

import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Wardrobe Gaps",
    description:
      "Discover what's missing from your wardrobe and find the pieces that could make your existing clothes more versatile.",
    tag: "AI WARDROBE ANALYSIS",
    href: "/shopping-assistant/wardrobe-gaps",
    linkText: "ANALYSE MY WARDROBE →",
    delay: "shop-delay-1",
  },
  {
    number: "02",
    title: "Personal Picks",
    description:
      "Get clothing recommendations based on your personal style, body profile, preferences and existing wardrobe.",
    tag: "AI RECOMMENDATIONS",
    href: "/shopping-assistant/recommendations",
    linkText: "GET PERSONAL PICKS →",
    delay: "shop-delay-2",
  },
  {
    number: "03",
    title: "Your Wishlist",
    description:
      "Keep track of pieces you love and build a thoughtful shopping list instead of buying impulsively.",
    tag: "YOUR SAVED PIECES",
    href: "/wishlist",
    linkText: "VIEW MY WISHLIST →",
    delay: "shop-delay-3",
  },
];

export default function ShoppingAssistantPage() {
  return (
    <main className="min-h-screen bg-[#F8F6F2] text-[#292720]">
      <section className="shop-hero px-6 py-24 md:px-16 md:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="shop-reveal mb-6 text-xs tracking-[0.35em] text-[#9B8068]">
            THE DRESSCODE SHOPPING ASSISTANT
          </p>

          <h1 className="shop-reveal shop-delay-1 max-w-4xl font-serif text-5xl leading-[1.12] md:text-7xl">
            Buy less.
            <br />
            <span className="italic text-[#A58A70]">Choose better.</span>
          </h1>

          <p className="shop-reveal shop-delay-2 mt-8 max-w-xl text-base leading-8 text-[#77736C] md:text-lg">
            Shopping should feel intentional. Discover what actually belongs
            in your wardrobe with recommendations shaped around your style,
            preferences and everyday life.
          </p>

          <Link
            href="/wardrobe"
            className="shop-reveal shop-delay-3 mt-10 inline-flex items-center gap-3 border border-[#292720] px-7 py-4 text-xs tracking-[0.18em] transition-all duration-300 hover:bg-[#292720] hover:text-white"
          >
            EXPLORE MY WARDROBE →
          </Link>
        </div>
      </section>

      <section className="px-6 pb-16 md:px-16">
        <div className="mx-auto max-w-7xl border-t border-[#DED9D0] pt-12">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div>
              <p className="mb-4 text-xs tracking-[0.3em] text-[#A58A70]">
                A MORE THOUGHTFUL WAY TO SHOP
              </p>

              <h2 className="font-serif text-4xl leading-tight md:text-5xl">
                Your wardrobe,
                <br />
                <span className="italic text-[#A58A70]">reimagined.</span>
              </h2>
            </div>

            <p className="max-w-lg text-sm leading-7 text-[#77736C] md:justify-self-end">
              Your shopping recommendations should make sense for what you
              already own. DRESSCODE brings your wardrobe and personal style
              together to help you make better choices.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-16">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className={`shop-card shop-reveal ${feature.delay} flex min-h-[330px] flex-col justify-between border border-[#E5DFD6] bg-[#FCFBF8] p-8`}
            >
              <div>
                <div className="mb-12 flex items-center justify-between">
                  <span className="font-serif text-3xl text-[#B39A80]">
                    {feature.number}
                  </span>

                  <span className="text-[9px] tracking-[0.2em] text-[#A58A70]">
                    {feature.tag}
                  </span>
                </div>

                <h3 className="mb-4 font-serif text-2xl">
                  {feature.title}
                </h3>

                <p className="text-sm leading-7 text-[#77736C]">
                  {feature.description}
                </p>
              </div>

              <Link
                href={feature.href}
                className="mt-8 border-t border-[#E5DFD6] pt-5 text-xs tracking-widest text-[#8B7057] transition-colors hover:text-[#292720]"
              >
                {feature.linkText}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#EDE7DE] px-6 py-20 md:px-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="mb-4 text-xs tracking-[0.3em] text-[#9B8068]">
              START WITH WHAT YOU OWN
            </p>

            <h2 className="max-w-xl font-serif text-3xl leading-tight md:text-4xl">
              Great style starts with understanding your own wardrobe.
            </h2>
          </div>

          <Link
            href="/wishlist"
            className="inline-flex w-fit items-center gap-3 border border-[#292720] px-7 py-4 text-xs tracking-widest transition-all duration-300 hover:bg-[#292720] hover:text-white"
          >
            OPEN MY WISHLIST →
          </Link>
        </div>
      </section>
    </main>
  );
}
