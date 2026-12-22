"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { CornerDecoration } from "@/components/ui/CornerDecoration";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      router.push("/play");
    } catch {
      setError("Network error while logging in.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen pt-32 pb-16 px-6 flex items-center justify-center bg-[#E61A66] text-[#212121]">
      <div className="relative z-10 w-full max-w-md bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 shadow-[0_10px_0_0_#212121]">
        <p className="font-display uppercase tracking-[0.2em] text-xs font-bold text-[#E61A66] mb-1">
          Lunar Airlock Access
        </p>
        <h1 className="sp-headline text-3xl text-[#212121] mb-6">
          Astronaut Login
        </h1>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#E61A66]/15 border-2 border-[#E61A66] text-sm font-semibold text-[#212121]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-3 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block font-display uppercase tracking-wider text-xs font-bold text-[#212121] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border-2 border-[#212121] rounded-xl px-4 py-3 text-sm text-[#212121] placeholder:text-[#212121]/40 focus:outline-none focus:border-[#E61A66]"
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2">
            <ButtonDnd
              type="submit"
              variant="crimson"
              disabled={loading}
              label={loading ? "Docking..." : "Enter Settlement"}
              className="w-full text-center"
            />
          </div>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-[#212121]/75">
          New to Sector 7?{" "}
          <Link href="/register" className="text-[#E61A66] font-bold hover:underline">
            Register an Astronaut Account
          </Link>
        </p>
      </div>
    </main>
  );
}
