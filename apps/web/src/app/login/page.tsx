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
    <main className="min-h-screen pt-32 pb-16 px-6 flex items-center justify-center bg-[#000015] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(217,31,64,0.16) 0%, rgba(16,15,44,0.6) 45%, #000015 80%)",
        }}
      />
      <div className="relative z-10 w-full max-w-md bg-[#151026]/90 border border-white/10 rounded-3xl p-8 shadow-[0_25px_70px_rgba(0,0,0,0.65)]">
        <p className="font-orbitron uppercase tracking-[0.24em] text-[11px] font-bold text-[#D91F40] mb-1">
          Lunar Airlock Access
        </p>
        <h1 className="font-orbitron text-2xl sm:text-3xl font-extrabold uppercase text-white mb-6">
          Astronaut Login
        </h1>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#D91F40]/15 border border-[#D91F40]/50 text-sm text-white">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-orbitron uppercase tracking-[0.14em] text-[11px] font-bold text-white/70 mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-[#000015]/80 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D91F40] transition-colors"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block font-orbitron uppercase tracking-[0.14em] text-[11px] font-bold text-white/70 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#000015]/80 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D91F40] transition-colors"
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

        <p className="mt-6 text-center text-xs text-white/60">
          New to Sector 7?{" "}
          <Link href="/register" className="text-[#D91F40] font-bold hover:underline">
            Register an Astronaut Account
          </Link>
        </p>
      </div>
    </main>
  );
}
