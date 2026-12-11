
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "Suggest a classy casual outfit for college.",
  "Help me discover my personal style.",
  "What colours go well with black?",
  "Plan an outfit for a dinner date.",
];

export default function StylistPage() {
  const router = useRouter();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hey! I'm your DRESSCODE stylist. Tell me where you're going, what you're in the mood for, or what you're struggling to style. Let's figure out your look together.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // Check whether the user is logged in
  useEffect(() => {
    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
      }
    }

    checkUser();
  }, [router]);

  // Automatically scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Send a message to the AI stylist
  async function sendMessage(message: string) {
    if (!message.trim() || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: message.trim() },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/stylist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Please try again.";

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: `Sorry, I couldn't respond: ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#292722]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-6 sm:px-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#e8e3da] pb-5">
          <div>
            <a
              href="/wardrobe"
              className="text-2xl font-semibold tracking-[0.18em]"
            >
              DRESSCODE
            </a>
            <p className="mt-1 text-xs tracking-[0.2em] text-[#8a8377]">
              YOUR PERSONAL STYLE COMPANION
            </p>
          </div>

          <div className="flex gap-3">
            <a
              href="/wardrobe"
              className="rounded-full border border-[#d9d3c8] px-4 py-2 text-sm transition hover:bg-[#eeeae2]"
            >
              My Wardrobe
            </a>

            <a
              href="/style-profile"
              className="rounded-full border border-[#d9d3c8] px-4 py-2 text-sm transition hover:bg-[#eeeae2]"
            >
              Style Profile
            </a>
          </div>
        </header>

        {/* Page heading */}
        <section className="py-8 text-center">
          <p className="mb-3 text-xs tracking-[0.3em] text-[#a18b70]">
            THE AI STYLIST
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl">
            Let's find your look.
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#827c72]">
            Your personal space to explore outfits, discover your aesthetic,
            and make getting dressed easier.
          </p>
        </section>

        {/* Chat area */}
        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden rounded-3xl border border-[#e8e3da] bg-white shadow-sm">

          {/* Chat header */}
          <div className="flex items-center gap-3 border-b border-[#eeeae4] px-5 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eee8dc] font-serif text-xl">
              D
            </div>

            <div>
              <h2 className="text-sm font-medium">DRESSCODE Stylist</h2>
              <p className="mt-1 text-xs text-[#938b80]">
                Your AI fashion companion
              </p>
            </div>

            <span className="ml-auto flex items-center gap-2 text-xs text-[#71846c]">
              <span className="h-2 w-2 rounded-full bg-[#71846c]" />
              Ready to style
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eee8dc] font-serif">
                    D
                  </div>
                )}

                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#292722] text-white"
                      : "rounded-bl-sm bg-[#f5f2ec] text-[#39362f]"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eee8dc] font-serif">
                  D
                </div>

                <div className="rounded-2xl bg-[#f5f2ec] px-4 py-3 text-sm text-[#827c72]">
                  Your stylist is thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="px-4 pb-4 sm:px-6">
              <p className="mb-3 text-xs tracking-wider text-[#938b80]">
                TRY ASKING
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="rounded-full border border-[#e5dfd5] px-3 py-2 text-left text-xs text-[#625c52] transition hover:border-[#292722] hover:bg-[#f8f6f1] disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#eeeae4] p-4 sm:p-5"
          >
            <div className="flex items-center gap-3 rounded-full border border-[#e5dfd5] bg-[#faf9f6] p-2 pl-5 focus-within:border-[#9b8a73]">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your style..."
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#aaa397]"
                disabled={loading}
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-full bg-[#292722] px-6 py-3 text-sm text-white transition hover:bg-[#514d43] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Send
              </button>
            </div>

            <p className="mt-3 text-center text-[10px] tracking-wide text-[#aaa397]">
              YOUR STYLE, YOUR RULES. ALWAYS.
            </p>
          </form>
        </section>

        <footer className="py-6 text-center text-xs text-[#aaa397]">
          DRESSCODE · MADE FOR YOUR EVERYDAY STYLE
        </footer>
      </div>
    </main>
  );
}
