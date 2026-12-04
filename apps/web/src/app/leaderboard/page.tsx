"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { OrnateDivider } from "@/components/ui/OrnateDivider";
import { Trophy } from "lucide-react";

export default function LeaderboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const res = await fetch("/api/leaderboard");
      if (!res.ok) return { leaderboard: [] };
      return res.json();
    },
  });

  const rows = data?.leaderboard ?? [];

  return (
    <main className="min-h-screen pt-28 pb-16 px-6 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <Trophy className="w-10 h-10 text-[#DE8435] mx-auto mb-3" />
        <p className="font-condensed uppercase tracking-[0.26em] text-xs text-[#DE8435]">
          Validated Sector 7 Rankings
        </p>
        <h1 className="font-display text-4xl font-bold text-[#F4EFE6] mt-1">Lunar Leaderboard</h1>
        <OrnateDivider />
      </div>

      <div className="bg-[#111726] border border-[#BDD6E6]/25 overflow-hidden">
        {isLoading ? (
          <p className="p-8 text-center text-[#BDD6E6]">Loading rankings...</p>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-[#BDD6E6]">
            No astronauts ranked yet. Register and complete a mission to claim #1!
          </p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#BDD6E6]/20 font-condensed uppercase tracking-[0.16em] text-xs text-[#BDD6E6]/70">
                <th className="py-3.5 px-5">Rank</th>
                <th className="py-3.5 px-5">Astronaut</th>
                <th className="py-3.5 px-5">Badge</th>
                <th className="py-3.5 px-5">Level</th>
                <th className="py-3.5 px-5 text-right">XP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r: { id: string; displayName: string; badge: string; level: number; xp: number }, i: number) => (
                <tr key={r.id} className="border-b border-[#BDD6E6]/10 hover:bg-[#070B14]/40">
                  <td className="py-3.5 px-5 font-display font-bold text-[#DE8435]">#{i + 1}</td>
                  <td className="py-3.5 px-5 text-[#F4EFE6] font-medium">{r.displayName}</td>
                  <td className="py-3.5 px-5 font-condensed text-xs text-[#BDD6E6]">{r.badge}</td>
                  <td className="py-3.5 px-5 text-[#F4EFE6]">Lv.{r.level}</td>
                  <td className="py-3.5 px-5 text-right font-mono text-[#DE8435]">{r.xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
