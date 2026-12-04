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
    <main className="min-h-screen pt-32 pb-16 px-6 flex items-center justify-center bg-[#070B14]">
      <div className="relative w-full max-w-md bg-[#111726] border border-[#BDD6E6]/25 p-8 shadow-2xl">
        <CornerDecoration position="top-right" color="#DE8435" />
        <p className="font-condensed uppercase tracking-[0.24em] text-xs text-[#DE8435] mb-1">
          New Crew Onboarding
        </p>
        <h1 className="font-display text-3xl font-bold text-[#F4EFE6] mb-6">Create Account</h1>

        {error && (
          <div className="mb-4 p-3 bg-[#E40712]/15 border border-[#E40712]/50 text-sm text-[#F4EFE6]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#DE8435]"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#DE8435]"
              placeholder="dosa_explorer"
            />
          </div>

          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#DE8435]"
              placeholder="Captain Karthik"
            />
          </div>

          <div>
            <label className="block font-condensed uppercase tracking-[0.14em] text-xs text-[#BDD6E6] mb-1.5">
              Password (6+ chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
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
              label={loading ? "Enlisting..." : "Launch Career"}
              className="w-full text-center"
            />
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-[#BDD6E6]/75">
          Already enlisted?{" "}
          <Link href="/login" className="text-[#DE8435] hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </main>
  );
}
