"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { CornerDecoration } from "@/components/ui/CornerDecoration";
import { OrnateDivider } from "@/components/ui/OrnateDivider";
import { DAILY_WEEKLY_MISSIONS, xpForNextLevel } from "@moon-paati/game-core";

const SUIT_COLORS = ["#F4EFE6", "#BDD6E6", "#DE8435", "#38BDF8", "#A78BFA", "#4ADE80"];
const VISOR_TINTS = ["#DE8435", "#38BDF8", "#E40712", "#FACC15"];

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return { user: null };
      return res.json();
    },
  });

  const user = data?.user;
  const [displayName, setDisplayName] = useState("");
  const [suitColor, setSuitColor] = useState("#F4EFE6");
  const [visorTint, setVisorTint] = useState("#DE8435");
  const [badge, setBadge] = useState("DOSA-1");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setSuitColor(user.customization.suitColor);
      setVisorTint(user.customization.visorTint);
      setBadge(user.customization.badge);
    }
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, suitColor, visorTint, badge }),
    });
    if (res.ok) {
      await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
      setSavedMsg("Suit & profile saved to lunar database!");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    router.push("/");
  }

  if (isLoading) {
    return (
      <main className="min-h-screen pt-32 px-6 text-center text-white/60 bg-[#000015]">
        Loading astronaut dossier...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen pt-32 px-6 text-center space-y-6 bg-[#000015]">
        <h1 className="font-orbitron text-2xl sm:text-3xl font-bold uppercase text-white">
          Sign in to view your Astronaut Profile
        </h1>
        <ButtonDnd label="Go to Login" variant="crimson" href="/login" />
      </main>
    );
  }

  const nextXp = xpForNextLevel(user.level);

  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#000015] text-white">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-orbitron uppercase tracking-[0.24em] text-xs font-bold text-[#D91F40]">
              Crew Dossier • @{user.username}
            </p>
            <h1 className="section-title section-title--large text-white mt-1">
              {user.displayName}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <ButtonDnd label="Launch 3D Game" variant="crimson" href="/play?mode=solo" />
            <button
              type="button"
              onClick={handleLogout}
              className="font-orbitron uppercase tracking-[0.14em] text-xs font-bold px-4 py-3 rounded-xl border border-[#D91F40]/60 text-white hover:bg-[#D91F40]/20 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#151026] border border-white/10 rounded-2xl p-5">
            <span className="font-orbitron uppercase text-[10px] text-white/50">Level</span>
            <p className="font-orbitron text-3xl font-extrabold text-[#D91F40] mt-1">{user.level}</p>
          </div>
          <div className="bg-[#151026] border border-white/10 rounded-2xl p-5">
            <span className="font-orbitron uppercase text-[10px] text-white/50">Total XP</span>
            <p className="font-orbitron text-3xl font-extrabold text-white mt-1">
              {user.xp} <span className="text-xs text-white/40">/ {nextXp}</span>
            </p>
          </div>
          <div className="bg-[#151026] border border-white/10 rounded-2xl p-5">
            <span className="font-orbitron uppercase text-[10px] text-white/50">Lunar Coins</span>
            <p className="font-orbitron text-3xl font-extrabold text-[#FCD052] mt-1">{user.lunarCoins}</p>
          </div>
          <div className="bg-[#151026] border border-white/10 rounded-2xl p-5">
            <span className="font-orbitron uppercase text-[10px] text-white/50">Achievements</span>
            <p className="font-orbitron text-3xl font-extrabold text-[#1DE29B] mt-1">
              {user.achievements?.length ?? 0}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customization */}
          <form
            onSubmit={saveProfile}
            className="relative bg-[#151026] border border-white/10 rounded-3xl p-7 space-y-5 shadow-2xl"
          >
            <h2 className="font-orbitron text-xl font-bold uppercase text-white">
              Astronaut Suit Customization
            </h2>

            <div>
              <label className="block font-orbitron uppercase text-[11px] font-bold text-white/60 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#000015]/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D91F40]"
              />
            </div>

            <div>
              <label className="block font-orbitron uppercase text-[11px] font-bold text-white/60 mb-2">
                Suit Color
              </label>
              <div className="flex flex-wrap gap-3">
                {SUIT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSuitColor(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-transform ${
                      suitColor === c ? "border-[#D91F40] scale-110" : "border-white/20"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block font-orbitron uppercase text-[11px] font-bold text-white/60 mb-2">
                Helmet Visor Tint
              </label>
              <div className="flex flex-wrap gap-3">
                {VISOR_TINTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setVisorTint(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-transform ${
                      visorTint === c ? "border-white scale-110" : "border-white/20"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block font-orbitron uppercase text-[11px] font-bold text-white/60 mb-1.5">
                Callsign Badge
              </label>
              <input
                type="text"
                maxLength={12}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-[#000015]/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D91F40]"
              />
            </div>

            {savedMsg && <p className="text-xs text-[#1DE29B] font-bold">{savedMsg}</p>}

            <ButtonDnd type="submit" variant="crimson" label="Save Suit Loadout" />
          </form>

          {/* Inventory & Achievements */}
          <div className="bg-[#151026] border border-white/10 rounded-3xl p-7 space-y-6 shadow-2xl">
            <div>
              <h2 className="font-orbitron text-xl font-bold uppercase text-white">
                Inventory &amp; Pantry
              </h2>
              {user.inventory?.length ? (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {user.inventory.map((item: { id: string; name: string; quantity: number; category: string }) => (
                    <div key={item.id} className="bg-[#000015]/80 border border-white/10 rounded-xl p-3 flex justify-between items-center">
                      <div>
                        <p className="text-sm text-white font-medium">{item.name}</p>
                        <span className="text-[10px] uppercase tracking-wider text-white/50">
                          {item.category}
                        </span>
                      </div>
                      <span className="font-orbitron text-lg font-bold text-[#FCD052]">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-white/60 mt-3 font-roboto">
                  Your lunar pantry is empty. Enter the 3D settlement to forage ingredients!
                </p>
              )}
            </div>

            <div>
              <h3 className="font-orbitron text-lg font-bold uppercase text-white">
                Unlocked Achievements
              </h3>
              {user.achievements?.length ? (
                <ul className="mt-3 space-y-2">
                  {user.achievements.map((a: { id: string; title: string }) => (
                    <li key={a.id} className="text-sm text-[#1DE29B] bg-[#000015]/80 border border-[#1DE29B]/25 rounded-xl px-3.5 py-2">
                      ★ {a.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-white/60 mt-2 font-roboto">
                  Cook a dish or complete Paati&apos;s mission to unlock your first badge.
                </p>
              )}
            </div>

            <div>
              <h3 className="font-orbitron text-lg font-bold uppercase text-white">
                Daily &amp; Weekly Orders
              </h3>
              <div className="mt-3 space-y-2.5">
                {DAILY_WEEKLY_MISSIONS.map((m) => (
                  <div key={m.id} className="bg-[#000015]/80 border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-orbitron font-bold uppercase tracking-wider text-[#D91F40]">
                        {m.cadence}
                      </span>
                      <p className="text-sm font-bold text-white">{m.title}</p>
                      <p className="text-xs text-white/60">{m.description}</p>
                    </div>
                    <span className="text-xs font-orbitron font-bold text-[#FCD052] shrink-0">+{m.rewardXp} XP</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
