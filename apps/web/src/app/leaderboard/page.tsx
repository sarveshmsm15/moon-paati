"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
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
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#FFD400] text-[#212121]">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 space-y-2">
          <Trophy className="w-12 h-12 text-[#E61A66] mx-auto" />
          <p className="font-display uppercase tracking-[0.2em] text-xs font-bold text-[#E61A66]">
            Validated Sector 7 Rankings
          </p>
          <h1 className="sp-headline text-4xl sm:text-6xl text-[#212121]">
            Lunar Leaderboard
          </h1>
        </div>

        <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl overflow-hidden shadow-[0_8px_0_0_#212121]">
          {isLoading ? (
            <p className="p-8 text-center font-semibold text-[#212121]/70">Loading rankings...</p>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center font-semibold text-[#212121]/70">
              No astronauts ranked yet. Register and complete a mission to claim #1!
            </p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#212121] bg-[#C2EFFF] font-display uppercase text-xs text-[#212121]">
                  <th className="py-4 px-5">Rank</th>
                  <th className="py-4 px-5">Astronaut</th>
                  <th className="py-4 px-5">Badge</th>
                  <th className="py-4 px-5">Level</th>
                  <th className="py-4 px-5 text-right">XP</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(
                  (
                    r: {
                      id: string;
                      displayName: string;
                      badge: string;
                      level: number;
                      xp: number;
                    },
                    i: number
                  ) => (
                    <tr
                      key={r.id}
                      className="border-b border-[#212121]/15 hover:bg-[#FFD400]/25 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-display font-bold text-[#E61A66]">
                        #{i + 1}
                      </td>
                      <td className="py-3.5 px-5 font-bold">{r.displayName}</td>
                      <td className="py-3.5 px-5 font-display text-xs text-[#AA33FF]">{r.badge}</td>
                      <td className="py-3.5 px-5 font-semibold">Lv.{r.level}</td>
                      <td className="py-3.5 px-5 text-right font-display font-bold text-[#212121]">
                        {r.xp}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
