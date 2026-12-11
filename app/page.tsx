import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F8F6F2] text-[#292722]">
      <Navbar />
      <Hero />
      <Features />
      <Footer />
    </main>
  );
}