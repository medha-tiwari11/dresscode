
const features = [
  { number: "01", title: "Digital Wardrobe", description: "Everything you own, organised in one beautiful digital space. Your wardrobe, without the clutter.", link: "/wardrobe", label: "Explore wardrobe", doodle: "hanger" },
  { number: "02", title: "Outfit Builder", description: "Mix and match pieces from your wardrobe to create outfits that reflect your personal style.", link: "/outfits", label: "Build outfits", doodle: "sparkle" },
  { number: "03", title: "Outfit Planner", description: "Plan your looks ahead of time. Know exactly what to wear for every occasion.", link: "/planner", label: "Plan your looks", doodle: "calendar" },
  { number: "04", title: "Style Profile", description: "Define your aesthetics, favourite colours and fashion preferences in one place.", link: "/style-profile", label: "Discover your style", doodle: "heart" },
  { number: "05", title: "Body & Fit Profile", description: "Personalised styling based on your body profile, measurements and fit preferences.", link: "/body-profile", label: "Personalise your fit", doodle: "ruler" },
  { number: "06", title: "AI Personal Stylist", description: "Have a conversation with your personal AI stylist and get recommendations tailored to you.", link: "/stylist", label: "Meet your stylist", doodle: "star" },
  { number: "07", title: "AI Outfit Generator", description: "Let AI create outfit combinations using clothes you already own.", link: "/generate-outfit", label: "Generate outfits", doodle: "magic" },
  { number: "08", title: "Avatar Studio", description: "Create and customise your own 3D avatar for a more personalised fashion experience.", link: "/avatar-studio", label: "Explore avatar studio", doodle: "avatar" },
  { number: "09", title: "Shopping Assistant", description: "Discover wardrobe gaps and find pieces that complement your existing collection.", link: "/shopping-assistant", label: "Explore shopping", doodle: "bag" },
  { number: "10", title: "Your Wishlist", description: "Save the pieces you love and keep track of what you want to add next.", link: "/wishlist", label: "View wishlist", doodle: "bow" },
];

function FeatureDoodle({ type }: { type: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 60 60" className={`feature-doodle doodle-${type}`} aria-hidden="true" {...common}>
      {type === "hanger" && <><path d="M27 17 C20 7 34 5 35 13 C36 17 30 18 30 22" /><path d="M30 22 L7 42 Q5 46 11 46 H49 Q55 46 53 42 L30 22Z" /></>}
      {type === "sparkle" && <path d="M30 5 L36 23 L55 30 L36 36 L30 55 L24 36 L5 30 L24 23Z" />}
      {type === "calendar" && <><rect x="9" y="12" width="42" height="38" rx="5" /><path d="M9 23 H51 M20 7 V17 M40 7 V17 M20 32 H24 M30 32 H34 M40 32 H44 M20 41 H24" /></>}
      {type === "heart" && <path d="M30 50 C20 40 7 30 9 19 C11 8 24 9 30 20 C36 9 49 8 51 19 C53 30 40 40 30 50Z" />}
      {type === "ruler" && <><path d="M9 42 L42 9 L52 19 L19 52Z" /><path d="M22 29 L27 34 M29 22 L34 27 M36 15 L41 20" /></>}
      {type === "star" && <path d="M30 5 L36 23 L55 30 L36 36 L30 55 L24 36 L5 30 L24 23Z" />}
      {type === "magic" && <><path d="M15 45 L40 20 L47 27 L22 52Z" /><path d="M43 7 V15 M39 11 H47 M12 12 V20 M8 16 H16 M49 42 V50 M45 46 H53" /></>}
      {type === "avatar" && <><circle cx="30" cy="20" r="10" /><path d="M11 52 C11 39 19 34 30 34 C41 34 49 39 49 52" /></>}
      {type === "bag" && <><path d="M10 22 H50 L53 51 H7Z" /><path d="M20 22 V17 C20 4 40 4 40 17 V22" /></>}
      {type === "bow" && <><path d="M29 28 C12 8 4 21 10 31 C16 38 25 32 29 28Z" /><path d="M31 28 C48 8 56 21 50 31 C44 38 35 32 31 28Z" /><path d="M29 29 L23 49 L31 41 L37 49 L31 29" /></>}
    </svg>
  );
}

export default function Features() {
  return (
    <section id="features" className="features-section px-5 pb-20 pt-14 sm:px-8 md:px-12 md:pb-28 md:pt-16">
      <div className="mb-12 max-w-2xl md:mb-16">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[#A18F7B] sm:text-xs">
          THE DRESSCODE EXPERIENCE
        </p>

        <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight sm:text-4xl md:mt-5 md:text-5xl">
          Everything you need to dress like yourself.
        </h2>

        <p className="mt-4 max-w-md text-[13px] leading-7 text-[#777168] sm:text-sm md:mt-5">
          Your wardrobe, your style, your personal AI fashion companion. All in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4 lg:gap-y-14">
        {features.map((feature) => (
          <a
            key={feature.number}
            href={feature.link}
            className="feature-card group block border-t border-[#D9D3C9] pt-5 transition-colors duration-300 md:pt-6"
          >
            <div className="mb-4 flex h-14 items-center justify-between md:mb-5 md:h-16">
              <p className="text-[11px] tracking-widest text-[#A18F7B]">
                {feature.number}
              </p>
              <FeatureDoodle type={feature.doodle} />
            </div>

            <h3 className="font-serif text-[23px] leading-snug transition-colors duration-300 group-hover:text-[#A18F7B] md:text-2xl">
              {feature.title}
            </h3>

            <p className="mt-3 text-[13px] leading-7 text-[#777168] md:mt-4 md:min-h-24 md:text-sm">
              {feature.description}
            </p>

            <span className="feature-link mt-5 inline-flex items-center gap-2 border-b border-[#292722] pb-1 text-[13px] text-[#292722] md:mt-6 md:text-sm">
              {feature.label}
              <span className="feature-arrow">→</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
