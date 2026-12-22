"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { CornerDecoration } from "@/components/ui/CornerDecoration";

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, displayName, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      router.push("/play");
    } catch {
      setError("Network error while registering.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen pt-32 pb-16 px-6 flex items-center justify-center bg-[#AA33FF] text-[#212121]">
      <div className="relative z-10 w-full max-w-md bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 shadow-[0_10px_0_0_#212121]">
        <p className="font-display uppercase tracking-[0.2em] text-xs font-bold text-[#E61A66] mb-1">
          New Crew Onboarding
        </p>
        <h1 className="sp-headline text-3xl text-[#212121] mb-6">
          Create Account
        </h1>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#E61A66]/15 border-2 border-[#E61A66] text-sm font-semibold text-[#212121]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-2.5 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-2.5 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="dosa_explorer"
            />
          </div>

          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-2.5 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="Captain Karthik"
            />
          </div>

          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Password (6+ chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-2.5 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2">
            <ButtonDnd
              type="submit"
              variant="crimson"
              disabled={loading}
              label={loading ? "Enlisting..." : "Launch Career"}
              className="w-full text-center"
            />
          </div>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-[#212121]/75">
          Already enlisted?{" "}
          <Link href="/login" className="text-[#E61A66] font-bold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </main>
  );
}
