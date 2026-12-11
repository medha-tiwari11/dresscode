
"use client";

import { useEffect, useState } from "react";
import { useHumanPackage, HumanEditor } from "humanforge/web";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AvatarStudioPage() {
  const { pkg, error } = useHumanPackage("/human");

  const [userId, setUserId] = useState<string | null>(null);
  const [savedConfig, setSavedConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadAvatar() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          setMessage("Please log in to use Avatar Studio.");
          return;
        }

        setUserId(user.id);

        const { data, error: fetchError } = await supabase
          .from("user_avatars")
          .select("config")
          .eq("user_id", user.id)
          .maybeSingle();

        if (fetchError) throw fetchError;

        if (data?.config) setSavedConfig(data.config);
      } catch (err: any) {
        console.error("Avatar loading error:", err);
        setMessage(err?.message || "Could not load your saved avatar.");
      } finally {
        setLoading(false);
      }
    }

    loadAvatar();
  }, []);

  async function saveAvatar(config: any) {
    if (!userId) {
      setMessage("Please log in before saving your avatar.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const { error: saveError } = await supabase
        .from("user_avatars")
        .upsert(
          {
            user_id: userId,
            config,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

      if (saveError) throw saveError;

      setSavedConfig(config);
      setMessage("Your avatar has been saved!");
    } catch (err: any) {
      console.error("Avatar saving error:", err);
      setMessage(err?.message || "Could not save your avatar.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return <p>Could not load avatar: {error.message}</p>;
  }

  if (loading || !pkg) {
    return <p>Loading your 3D avatar...</p>;
  }

  if (!userId) {
    return (
      <main style={{ padding: "30px" }}>
        <Link href="/" className="text-sm text-[#8b7564] hover:underline">
          ← Back to Home
        </Link>
        <p className="mt-6">{message || "Please log in to continue."}</p>
      </main>
    );
  }

  return (
    <main style={{ padding: "30px", minHeight: "100vh" }}>
      <Link
        href="/"
        className="inline-block text-sm text-[#8b7564] transition hover:text-[#51483F] hover:underline"
      >
        ← Back to Home
      </Link>

      <h1 className="mt-6 font-serif text-3xl">Avatar Studio</h1>
      <p className="mt-2 text-sm text-[#777168]">
        Customise your personal 3D avatar.
      </p>

      {message && (
        <p style={{ marginTop: "15px" }}>{message}</p>
      )}

      {saving && <p>Saving your avatar...</p>}

      <div style={{ height: "750px", marginTop: "25px" }}>
        <HumanEditor
          pkg={pkg}
          options={{ gender: "female" }}
          value={savedConfig || undefined}
          randomize={!savedConfig}
          background="#f3eee9"
          accentColor="#8b5e55"
          onSave={(config) => saveAvatar(config)}
        />
      </div>
    </main>
  );
}
