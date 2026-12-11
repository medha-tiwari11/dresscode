
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const onboardingCompleted =
      data.user.user_metadata?.onboarding_completed;

    if (onboardingCompleted === false) {
      router.push("/onboarding");
    } else {
      router.push("/");
    }

    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-sm">
        <p className="text-sm tracking-[0.3em] text-center text-[#9A806B]">
          DRESSCODE
        </p>

        <h1 className="text-3xl font-serif text-center mt-6 text-[#292722]">
          Welcome back
        </h1>

        <p className="text-sm text-center text-gray-500 mt-3">
          Your wardrobe is waiting.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm mb-2">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[#9A806B]"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[#9A806B]"
              placeholder="Your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#292722] text-white py-3 rounded-lg hover:bg-[#51483F] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        {message && (
          <p className="text-sm text-center mt-5 text-red-600">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
