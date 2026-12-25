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
    <main className="min-h-screen pt-36 pb-20 px-5 sm:px-8 flex items-center justify-center bg-[#0f0f0f] text-white">
      <div className="relative z-10 w-full max-w-md bg-white text-black border-2 border-black rounded-[6px] p-8">
        <p className="rc-technical text-[#fe2902] mb-1">
          // Lunar Airlock Access
        </p>
        <h1 className="rc-h2 text-4xl sm:text-5xl text-black mb-6">
          Astronaut Login
        </h1>

        {error && (
          <div className="mb-4 p-3 rounded-[4px] bg-[#fda1c5] border-2 border-black text-sm font-semibold text-black">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block rc-technical text-[11px] text-black mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full bg-white border-2 border-black rounded-[4px] px-4 py-3 text-sm text-black placeholder:text-black/40 focus:outline-none focus:border-[#fe2902]"
              placeholder="astronaut@moonpaati.com"
            />
          </div>

          <div>
            <label className="block rc-technical text-[11px] text-black mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border-2 border-black rounded-[4px] px-4 py-3 text-sm text-black placeholder:text-black/40 focus:outline-none focus:border-[#fe2902]"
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

        <p className="mt-6 text-center text-xs font-semibold text-black/70">
          New to Sector 7?{" "}
          <Link href="/register" className="text-[#fe2902] font-bold hover:underline">
            Register an Astronaut Account
          </Link>
        </p>
      </div>
    </main>
  );
}
