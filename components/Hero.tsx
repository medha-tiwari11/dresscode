
export default function Hero() {
  return (
    <section className="hero-section relative flex min-h-[750px] flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">

      {/* HAND-DRAWN DOODLES */}

      <svg className="doodle sparkle-one" viewBox="0 0 60 60" fill="none" aria-hidden="true">
        <path d="M30 3 C34 21 39 26 57 30 C39 34 34 39 30 57 C26 39 21 34 3 30 C21 26 26 21 30 3Z" stroke="currentColor" strokeWidth="1.4" />
      </svg>

      <svg className="doodle hanger" viewBox="0 0 120 100" fill="none" aria-hidden="true">
        <path d="M55 29 C43 16 58 7 66 17 C73 26 59 29 59 38" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M59 38 L10 73 Q5 79 14 79 H106 Q115 79 108 73 L59 38Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>

      <svg className="doodle bow" viewBox="0 0 100 80" fill="none" aria-hidden="true">
        <path d="M49 39 C32 10 8 14 13 34 C17 49 35 44 49 39" stroke="currentColor" strokeWidth="1.5" />
        <path d="M51 39 C68 10 92 14 87 34 C83 49 65 44 51 39" stroke="currentColor" strokeWidth="1.5" />
        <path d="M48 40 L35 70 L49 58 L55 70 L52 40" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <svg className="doodle small-star" viewBox="0 0 60 60" fill="none" aria-hidden="true">
        <path d="M30 5 L35 25 L55 30 L35 35 L30 55 L25 35 L5 30 L25 25Z" stroke="currentColor" strokeWidth="1.4" />
      </svg>

      <svg className="doodle heart-doodle" viewBox="0 0 60 60" fill="none" aria-hidden="true">
        <path d="M30 50 C22 40 5 29 9 17 C13 5 26 10 30 20 C34 10 47 5 51 17 C55 29 38 40 30 50Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      <svg className="doodle arrow-doodle" viewBox="0 0 100 70" fill="none" aria-hidden="true">
        <path d="M8 55 C25 5 67 5 87 29 M87 29 L67 25 M87 29 L82 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <svg className="doodle flower-doodle" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 40 C20 10 10 30 40 40 C10 50 30 70 40 40 C50 70 70 50 40 40 C70 30 50 10 40 40Z" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="40" cy="40" r="4" stroke="currentColor" />
      </svg>

      {/* MAIN HERO CONTENT */}

      <div className="relative z-10 flex max-w-5xl flex-col items-center">

        <p className="hero-eyebrow mb-8 text-xs uppercase tracking-[0.4em] text-[#8A8175]">
          YOUR PERSONAL AI FASHION COMPANION
        </p>

        <h2 className="hero-title font-serif text-6xl leading-[1.08] md:text-8xl">
          Get dressed.
          <br />
          <span className="hero-underline italic">
            Get inspired.
          </span>
        </h2>

        <p className="hero-description mt-10 max-w-xl text-sm leading-8 text-[#777168] md:text-base">
          Your wardrobe, personal style and AI stylist,
          all in one place. Discover new outfits,
          understand what works for you and make
          getting dressed your favourite part of the day.
        </p>

        <div className="hero-actions mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <a
            href="/signup"
            className="rounded-full bg-[#292722] px-10 py-4 text-sm text-white hover:bg-[#776B5B]"
          >
            Get Started
          </a>

          <a
            href="#features"
            className="rounded-full border border-[#292722] px-10 py-4 text-sm hover:bg-[#292722] hover:text-white"
          >
            Explore Features
          </a>
        </div>

        <p className="hero-footer mt-10 text-[10px] tracking-[0.3em] text-[#A99B88]">
          STYLE IS PERSONAL. YOUR EXPERIENCE SHOULD BE TOO.
        </p>
      </div>

      {/* FLOATING FEATURE TAGS */}

      <div className="hero-feature-tags">

        <a href="/wardrobe" className="hero-feature-tag tag-wardrobe">
          Wardrobe
        </a>

        <a href="/stylist" className="hero-feature-tag tag-stylist">
          AI Stylist
        </a>

        <a href="/generate-outfit" className="hero-feature-tag tag-outfit">
          Outfit Generator
        </a>

        <a href="/avatar-studio" className="hero-feature-tag tag-avatar">
          Avatar Studio
        </a>

        <a href="/shopping-assistant" className="hero-feature-tag tag-shopping">
          Shopping Assistant
        </a>

      </div>
    </section>
  );
}
