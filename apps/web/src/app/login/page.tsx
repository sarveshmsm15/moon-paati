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
    <main className="min-h-screen pt-32 pb-16 px-6 flex items-center justify-center bg-[#070B14]">
      <div className="relative w-full max-w-md bg-[#111726] border border-[#BDD6E6]/25 p-8 shadow-2xl">
        <CornerDecoration position="top-right" color="#DE8435" />
        <p className="font-condensed uppercase tracking-[0.24em] text-xs text-[#DE8435] mb-1">
          Lunar Airlock Access
        </p>
        <h1 className="font-display text-3xl font-bold text-[#F4EFE6] mb-6">Astronaut Login</h1>

        {error && (
          <div className="mb-4 p-3 bg-[#E40712]/15 border border-[#E40712]/50 text-sm text-[#F4EFE6]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#DE8435]"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#DE8435]"
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2">
            <ButtonDnd
              type="submit"
              disabled={loading}
              label={loading ? "Docking..." : "Enter Settlement"}
              className="w-full text-center"
            />
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-[#BDD6E6]/75">
          New to Sector 7?{" "}
          <Link href="/register" className="text-[#DE8435] hover:underline">
            Register an Astronaut Account
          </Link>
        </p>
      </div>
    </main>
  );
}
