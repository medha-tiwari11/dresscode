
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const features = [
  { name: "Digital Wardrobe", href: "/wardrobe" },
  { name: "Outfit Builder", href: "/outfits" },
  { name: "Outfit Planner", href: "/planner" },
  { name: "Style Profile", href: "/style-profile" },
  { name: "Body & Fit Profile", href: "/body-profile" },
  { name: "AI Personal Stylist", href: "/stylist" },
  { name: "AI Outfit Generator", href: "/generate-outfit" },
  { name: "Avatar Studio", href: "/avatar-studio" },
  { name: "Shopping Assistant", href: "/shopping-assistant" },
  { name: "Wishlist", href: "/wishlist" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) setIsLoggedIn(!!session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Unable to log out. Please try again.");
      return;
    }

    setIsLoggedIn(false);
    setMenuOpen(false);
    setFeaturesOpen(false);
    window.location.href = "/";
  }

  function closeMenus() {
    setMenuOpen(false);
    setFeaturesOpen(false);
  }

  return (
    <nav className="relative z-50 flex flex-wrap items-center justify-between bg-[#FDFCF9] px-5 py-5 md:px-12 md:py-6">
      <a
        href="/"
        className="font-serif text-xl tracking-[0.12em] transition-opacity hover:opacity-60 sm:text-2xl"
      >
        DRESSCODE.
      </a>

      {/* DESKTOP NAVIGATION */}
      <div className="hidden items-center gap-8 text-sm md:flex">
        <a href="/wardrobe" className="transition hover:text-[#A18F7B]">
          Wardrobe
        </a>

        <a href="/stylist" className="transition hover:text-[#A18F7B]">
          AI Stylist
        </a>

        <a href="/shopping-assistant" className="transition hover:text-[#A18F7B]">
          Shopping
        </a>

        <div className="group relative">
          <button
            type="button"
            aria-haspopup="true"
            className="flex items-center gap-2 py-3 transition hover:text-[#A18F7B]"
          >
            Explore Features
            <span className="text-xs transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180">
              ↓
            </span>
          </button>

          <div className="invisible absolute right-0 top-full w-64 translate-y-2 rounded-xl border border-[#E5DED4] bg-[#FDFCF9] p-3 opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <p className="px-3 pb-2 pt-1 text-[10px] tracking-[0.2em] text-[#A18F7B]">
              THE DRESSCODE EXPERIENCE
            </p>

            {features.map((feature) => (
              <a
                key={feature.href}
                href={feature.href}
                className="block rounded-lg px-3 py-2.5 text-sm text-[#51483F] transition hover:translate-x-1 hover:bg-[#F2EEE8]"
              >
                {feature.name}
              </a>
            ))}

            {isLoggedIn && (
              <>
                <div className="my-2 border-t border-[#E5DED4]" />
                <a
                  href="/dashboard"
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#9A806B] transition hover:bg-[#F2EEE8]"
                >
                  My Dashboard →
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* DESKTOP ACTIONS */}
      <div className="hidden items-center gap-4 md:flex">
        <a
          href={isLoggedIn ? "/wardrobe" : "/signup"}
          className="rounded-full border border-[#292722] px-6 py-3 text-sm transition duration-300 hover:bg-[#292722] hover:text-white"
        >
          {isLoggedIn ? "My Wardrobe" : "Get Started"}
        </a>

        {isLoggedIn ? (
          <button onClick={handleLogout} className="text-sm transition hover:text-[#A18F7B]">
            Log Out
          </button>
        ) : (
          <a href="/login" className="text-sm transition hover:text-[#A18F7B]">
            Log In
          </a>
        )}
      </div>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        className="rounded-full border border-[#E5DED4] px-4 py-2.5 text-[10px] tracking-[0.18em] transition hover:bg-[#F2EEE8] md:hidden"
      >
        {menuOpen ? "CLOSE ×" : "MENU +"}
      </button>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div className="mt-5 w-full border-t border-[#E5DED4] pt-5 md:hidden">
          <div className="flex flex-col gap-0 text-sm text-[#51483F]">
            <a href="/wardrobe" onClick={closeMenus} className="border-b border-[#EEE9E1] py-4">
              Wardrobe
            </a>

            <a href="/stylist" onClick={closeMenus} className="border-b border-[#EEE9E1] py-4">
              AI Stylist
            </a>

            <a href="/shopping-assistant" onClick={closeMenus} className="border-b border-[#EEE9E1] py-4">
              Shopping Assistant
            </a>

            <div className="border-b border-[#EEE9E1] py-4">
              <button
                type="button"
                onClick={() => setFeaturesOpen(!featuresOpen)}
                aria-expanded={featuresOpen}
                className="flex w-full items-center justify-between text-left"
              >
                Explore Features
                <span className={`transition-transform duration-300 ${featuresOpen ? "rotate-180" : ""}`}>
                  ↓
                </span>
              </button>

              {featuresOpen && (
                <div className="mt-4 flex flex-col gap-0 border-l border-[#D9D3C9] pl-4 text-[13px] text-[#777168]">
                  {features.map((feature) => (
                    <a
                      key={feature.href}
                      href={feature.href}
                      onClick={closeMenus}
                      className="py-3 transition hover:text-[#A18F7B]"
                    >
                      {feature.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {isLoggedIn && (
              <a href="/dashboard" onClick={closeMenus} className="border-b border-[#EEE9E1] py-4">
                My Dashboard
              </a>
            )}

            <div className="flex flex-wrap items-center gap-5 pt-6">
              <a
                href={isLoggedIn ? "/wardrobe" : "/signup"}
                onClick={closeMenus}
                className="rounded-full border border-[#292722] px-6 py-3.5 text-sm transition hover:bg-[#292722] hover:text-white"
              >
                {isLoggedIn ? "My Wardrobe" : "Get Started"}
              </a>

              {isLoggedIn ? (
                <button onClick={handleLogout} className="text-sm transition hover:text-[#A18F7B]">
                  Log Out
                </button>
              ) : (
                <a href="/login" onClick={closeMenus} className="text-sm transition hover:text-[#A18F7B]">
                  Log In
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
