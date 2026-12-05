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
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#000015] text-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <Trophy className="w-10 h-10 text-[#FCD052] mx-auto mb-3" />
          <p className="font-orbitron uppercase tracking-[0.26em] text-xs font-bold text-[#D91F40]">
            Validated Sector 7 Rankings
          </p>
          <h1 className="section-title section-title--large text-white mt-2">
            Lunar Leaderboard
          </h1>
        </div>

        <div className="bg-[#151026] border border-white/10 rounded-3xl overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.5)]">
          {isLoading ? (
            <p className="p-8 text-center text-white/60 font-roboto">Loading rankings...</p>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center text-white/60 font-roboto">
              No astronauts ranked yet. Register and complete a mission to claim #1!
            </p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 font-orbitron uppercase tracking-[0.14em] text-[11px] text-white/60">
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
                      className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-5 font-orbitron font-bold text-[#D91F40]">
                        #{i + 1}
                      </td>
                      <td className="py-3.5 px-5 text-white font-medium">{r.displayName}</td>
                      <td className="py-3.5 px-5 font-orbitron text-xs text-[#1DE29B]">
                        {r.badge}
                      </td>
                      <td className="py-3.5 px-5 text-white">Lv.{r.level}</td>
                      <td className="py-3.5 px-5 text-right font-orbitron font-bold text-[#FCD052]">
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
