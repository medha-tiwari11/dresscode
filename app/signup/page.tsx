
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          onboarding_completed: false,
        },
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setSignupSuccess(true);
    }

    setLoading(false);
  }

  if (signupSuccess) {
    return (
      <main className="min-h-screen bg-[#F8F6F2] flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-sm text-center">
          <p className="text-sm tracking-[0.3em] text-[#9A806B]">
            DRESSCODE
          </p>

          <div className="my-8 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F2EEE8] text-2xl text-[#9A806B]">
              ✓
            </div>
          </div>

          <h1 className="font-serif text-3xl text-[#292722]">
            Welcome to DRESSCODE.
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#777168]">
            Your account has been created successfully.
            We've sent a confirmation link to:
          </p>

          <p className="mt-3 break-all font-medium text-[#80664F]">
            {email}
          </p>

          <p className="mt-5 text-sm leading-7 text-[#777168]">
            Confirm your email address to activate your account.
            Once confirmed, log in to start building your personal
            fashion experience.
          </p>

          <Link
            href="/login"
            className="mt-8 inline-block w-full rounded-lg bg-[#292722] py-3 text-sm text-white transition hover:bg-[#51483F]"
          >
            Continue to Log In
          </Link>

          <Link
            href="/"
            className="mt-5 inline-block text-sm text-[#80664F] transition hover:opacity-60"
          >
            Back to homepage
          </Link>
        </div>
      </main>
    );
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
            <label className="block text-sm mb-2">
              Email address
            </label>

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
            <label className="block text-sm mb-2">
              Password
            </label>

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
            className="w-full bg-[#292722] text-white py-3 rounded-lg transition hover:bg-[#51483F] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {message && (
          <p className="text-sm text-center mt-5 text-red-600">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[#80664F] underline underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
