
export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 md:px-12 py-6">

      {/* BRAND NAME */}
      <h1 className="font-serif text-2xl tracking-[0.12em]">
        DRESSCODE.
      </h1>

      {/* NAVIGATION LINKS */}
      <div className="hidden md:flex gap-10 text-sm">
        <a href="#wardrobe" className="hover:opacity-50 transition">
          Wardrobe
        </a>

        <a href="#styling" className="hover:opacity-50 transition">
          Styling
        </a>

        <a href="#about" className="hover:opacity-50 transition">
          About
        </a>
      </div>

      {/* GET STARTED BUTTON */}
      <a
        href="#wardrobe"
        className="rounded-full border border-[#292722] px-6 py-3 text-sm hover:bg-[#292722] hover:text-white transition"
      >
        Get Started
      </a>

    </nav>
  );
}
