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
      <main className="min-h-screen pt-32 px-6 text-center text-[#212121] bg-[#FFD400] font-display font-bold">
        Loading astronaut dossier...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen pt-32 px-6 text-center space-y-6 bg-[#E61A66] text-[#FFFFF5]">
        <h1 className="sp-headline text-3xl sm:text-5xl">
          Sign in to view your Astronaut Profile
        </h1>
        <ButtonDnd label="Go to Login" variant="crimson" href="/login" />
      </main>
    );
  }

  const nextXp = xpForNextLevel(user.level);

  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#FFD400] text-[#212121]">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display uppercase tracking-[0.2em] text-xs font-bold text-[#E61A66]">
              Crew Dossier • @{user.username}
            </p>
            <h1 className="sp-headline text-4xl sm:text-5xl text-[#212121] mt-1">
              {user.displayName}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <ButtonDnd label="Launch 3D Game" variant="crimson" href="/play?mode=solo" />
            <button
              type="button"
              onClick={handleLogout}
              className="sp-btn-pink px-5 py-3 text-xs uppercase"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-2xl p-5 shadow-[0_6px_0_0_#212121]">
            <span className="font-display uppercase text-xs font-bold text-[#212121]/60">Level</span>
            <p className="font-display text-3xl font-bold text-[#E61A66] mt-1">{user.level}</p>
          </div>
          <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-2xl p-5 shadow-[0_6px_0_0_#212121]">
            <span className="font-display uppercase text-xs font-bold text-[#212121]/60">Total XP</span>
            <p className="font-display text-3xl font-bold text-[#212121] mt-1">
              {user.xp} <span className="text-xs text-[#212121]/50">/ {nextXp}</span>
            </p>
          </div>
          <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-2xl p-5 shadow-[0_6px_0_0_#212121]">
            <span className="font-display uppercase text-xs font-bold text-[#212121]/60">Lunar Coins</span>
            <p className="font-display text-3xl font-bold text-[#EB8D00] mt-1">{user.lunarCoins}</p>
          </div>
          <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-2xl p-5 shadow-[0_6px_0_0_#212121]">
            <span className="font-display uppercase text-xs font-bold text-[#212121]/60">Achievements</span>
            <p className="font-display text-3xl font-bold text-[#AA33FF] mt-1">
              {user.achievements?.length ?? 0}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customization */}
          <form
            onSubmit={saveProfile}
            className="relative bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-7 space-y-5 shadow-[0_8px_0_0_#212121]"
          >
            <h2 className="font-display text-2xl font-bold uppercase text-[#212121]">
              Astronaut Suit Customization
            </h2>

            <div>
              <label className="block font-display uppercase text-xs font-bold text-[#212121]/70 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-white border-2 border-[#212121] rounded-xl px-3.5 py-2.5 text-sm text-[#212121] focus:outline-none focus:border-[#E61A66]"
              />
            </div>

            <div>
              <label className="block font-display uppercase text-xs font-bold text-[#212121]/70 mb-2">
                Suit Color
              </label>
              <div className="flex flex-wrap gap-3">
                {SUIT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSuitColor(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-transform ${
                      suitColor === c ? "border-[#E61A66] scale-110" : "border-[#212121]/30"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block font-display uppercase text-xs font-bold text-[#212121]/70 mb-2">
                Helmet Visor Tint
              </label>
              <div className="flex flex-wrap gap-3">
                {VISOR_TINTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setVisorTint(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-transform ${
                      visorTint === c ? "border-[#212121] scale-110" : "border-[#212121]/30"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block font-display uppercase text-xs font-bold text-[#212121]/70 mb-1.5">
                Callsign Badge
              </label>
              <input
                type="text"
                maxLength={12}
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-white border-2 border-[#212121] rounded-xl px-3.5 py-2.5 text-sm text-[#212121] focus:outline-none focus:border-[#E61A66]"
              />
            </div>

            {savedMsg && <p className="text-xs text-[#AA33FF] font-bold">{savedMsg}</p>}

            <ButtonDnd type="submit" variant="crimson" label="Save Suit Loadout" />
          </form>

          {/* Inventory & Achievements */}
          <div className="bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-7 space-y-6 shadow-[0_8px_0_0_#212121]">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase text-[#212121]">
                Inventory &amp; Pantry
              </h2>
              {user.inventory?.length ? (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {user.inventory.map((item: { id: string; name: string; quantity: number; category: string }) => (
                    <div key={item.id} className="bg-white border-2 border-[#212121] rounded-xl p-3 flex justify-between items-center">
                      <div>
                        <p className="text-sm text-[#212121] font-bold">{item.name}</p>
                        <span className="text-[10px] uppercase tracking-wider text-[#212121]/60">
                          {item.category}
                        </span>
                      </div>
                      <span className="font-display text-lg font-bold text-[#E61A66]">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#212121]/70 mt-3 font-medium">
                  Your lunar pantry is empty. Enter the 3D settlement to forage ingredients!
                </p>
              )}
            </div>

            <div>
              <h3 className="font-display text-xl font-bold uppercase text-[#212121]">
                Unlocked Achievements
              </h3>
              {user.achievements?.length ? (
                <ul className="mt-3 space-y-2">
                  {user.achievements.map((a: { id: string; title: string }) => (
                    <li key={a.id} className="text-sm font-bold text-[#212121] bg-[#C2EFFF] border-2 border-[#212121] rounded-xl px-3.5 py-2">
                      ★ {a.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#212121]/70 mt-2 font-medium">
                  Cook a dish or complete Paati&apos;s mission to unlock your first badge.
                </p>
              )}
            </div>

            <div>
              <h3 className="font-display text-xl font-bold uppercase text-[#212121]">
                Daily &amp; Weekly Orders
              </h3>
              <div className="mt-3 space-y-2.5">
                {DAILY_WEEKLY_MISSIONS.map((m) => (
                  <div key={m.id} className="bg-white border-2 border-[#212121] rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#E61A66]">
                        {m.cadence}
                      </span>
                      <p className="text-sm font-bold text-[#212121]">{m.title}</p>
                      <p className="text-xs text-[#212121]/70">{m.description}</p>
                    </div>
                    <span className="text-xs font-display font-bold text-[#EB8D00] shrink-0">+{m.rewardXp} XP</span>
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
