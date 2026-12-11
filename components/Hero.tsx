
export default function Hero() {
  return (
    <section className="hero-section relative flex min-h-[750px] flex-col items-center justify-center overflow-hidden px-6 text-center">

      {/* DOODLE 1 - SPARKLE */}
      <svg
        className="doodle sparkle-one"
        viewBox="0 0 60 60"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M30 3 C34 21 39 26 57 30 C39 34 34 39 30 57 C26 39 21 34 3 30 C21 26 26 21 30 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>

      {/* DOODLE 2 - HANGER */}
      <svg
        className="doodle hanger"
        viewBox="0 0 120 100"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M55 29 C43 16 58 7 66 17 C73 26 59 29 59 38"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M59 38 L10 73 Q5 79 14 79 H106 Q115 79 108 73 L59 38Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>

      {/* DOODLE 3 - BOW */}
      <svg
        className="doodle bow"
        viewBox="0 0 100 80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M49 39 C32 10 8 14 13 34 C17 49 35 44 49 39"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M51 39 C68 10 92 14 87 34 C83 49 65 44 51 39"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M48 40 L35 70 L49 58 L55 70 L52 40"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* DOODLE 4 - SMALL STAR */}
      <svg
        className="doodle small-star"
        viewBox="0 0 60 60"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M30 5 L35 25 L55 30 L35 35 L30 55 L25 35 L5 30 L25 25Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>

      {/* HERO CONTENT */}
      <div className="relative z-10 flex flex-col items-center">

        <p className="mb-8 text-xs uppercase tracking-[0.4em] text-[#8A8175]">
          Your Style. Your World.
        </p>

        <h2 className="max-w-5xl font-serif text-6xl leading-[1.1] md:text-8xl">
          Your wardrobe,
          <br />
          <span className="italic">reimagined.</span>
        </h2>

        <p className="mt-8 max-w-xl text-sm leading-8 text-[#777168] md:text-base">
          Discover new ways to style what you own.
          Build your digital wardrobe, experiment with
          outfits and find your personal style.
        </p>

        <a
          href="#wardrobe"
          className="mt-10 rounded-full bg-[#292722] px-10 py-4 text-sm text-white transition duration-300 hover:bg-[#776B5B] hover:scale-105"
        >
          Explore Your Wardrobe
        </a>

        <p className="mt-8 text-[10px] tracking-[0.3em] text-[#A99B88]">
          A NEW WAY TO EXPERIENCE FASHION
        </p>

      </div>
    </section>
  );
}
