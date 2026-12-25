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
    <main className="min-h-screen pt-36 pb-20 px-5 sm:px-8 bg-[#0f0f0f] text-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 space-y-2">
          <Trophy className="w-10 h-10 text-[#ffe71c] mx-auto" />
          <p className="rc-technical text-[#ff5598]">// Validated Sector 7 Rankings</p>
          <h1 className="rc-h1 text-5xl sm:text-7xl text-white">
            Lunar Leaderboard
          </h1>
        </div>

        <div className="bg-black border-2 border-white/25 rounded-[6px] overflow-hidden">
          {isLoading ? (
            <p className="p-8 text-center font-medium text-white/70">Loading rankings...</p>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center font-medium text-white/70">
              No astronauts ranked yet. Register and complete a mission to claim #1!
            </p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-black bg-[#ffe71c] rc-technical text-[11px] text-black">
                  <th className="py-4 px-5">Rank</th>
                  <th className="py-4 px-5">Astronaut</th>
                  <th className="py-4 px-5">Badge</th>
                  <th className="py-4 px-5">Level</th>
                  <th className="py-4 px-5 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/15">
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
                      className="hover:bg-white/10 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-heading text-2xl font-bold text-[#ffe71c]">
                        #{i + 1}
                      </td>
                      <td className="py-3.5 px-5 font-bold">{r.displayName}</td>
                      <td className="py-3.5 px-5 rc-technical text-[10px] text-[#7ec3f7]">{r.badge}</td>
                      <td className="py-3.5 px-5 font-semibold text-white/80">Lv.{r.level}</td>
                      <td className="py-3.5 px-5 text-right font-heading text-2xl font-bold text-[#00ddb9]">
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
