
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Account created! Check your email to confirm your account.");
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#F8F6F2] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-sm">
        <p className="text-sm tracking-[0.3em] text-center text-[#9A806B]">
          DRESSCODE
        </p>

        <h1 className="text-3xl font-serif text-center mt-6 text-[#292722]">
          Create your account
        </h1>

        <p className="text-sm text-center text-gray-500 mt-3">
          Your personal wardrobe starts here.
        </p>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[#9A806B]"
              placeholder="At least 6 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#292722] text-white py-3 rounded-lg hover:bg-[#51483F] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        {message && (
          <p className="text-sm text-center mt-5 text-[#80664F]">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
