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
      <main className="min-h-screen pt-32 px-6 text-center text-[#BDD6E6]">
        Loading astronaut dossier...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen pt-32 px-6 text-center space-y-6">
        <h1 className="font-display text-3xl text-[#F4EFE6]">Sign in to view your Astronaut Profile</h1>
        <ButtonDnd label="Go to Login" href="/login" />
      </main>
    );
  }

  const nextXp = xpForNextLevel(user.level);

  return (
    <main className="min-h-screen pt-28 pb-16 px-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-condensed uppercase tracking-[0.24em] text-xs text-[#DE8435]">
            Crew Dossier • @{user.username}
          </p>
          <h1 className="font-display text-4xl font-bold text-[#F4EFE6]">{user.displayName}</h1>
        </div>
        <div className="flex items-center gap-4">
          <ButtonDnd label="Launch 3D Game" href="/play" />
          <button
            type="button"
            onClick={handleLogout}
            className="font-condensed uppercase tracking-[0.16em] text-xs px-4 py-2.5 border border-[#E40712]/60 text-[#F4EFE6] hover:bg-[#E40712]/20"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-5">
          <span className="font-condensed uppercase text-xs text-[#BDD6E6]/70">Level</span>
          <p className="font-display text-3xl font-bold text-[#DE8435]">{user.level}</p>
        </div>
        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-5">
          <span className="font-condensed uppercase text-xs text-[#BDD6E6]/70">Total XP</span>
          <p className="font-display text-3xl font-bold text-[#F4EFE6]">
            {user.xp} <span className="text-xs text-[#BDD6E6]/60">/ {nextXp}</span>
          </p>
        </div>
        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-5">
          <span className="font-condensed uppercase text-xs text-[#BDD6E6]/70">Lunar Coins</span>
          <p className="font-display text-3xl font-bold text-[#FBBF24]">{user.lunarCoins}</p>
        </div>
        <div className="bg-[#111726] border border-[#BDD6E6]/20 p-5">
          <span className="font-condensed uppercase text-xs text-[#BDD6E6]/70">Achievements</span>
          <p className="font-display text-3xl font-bold text-[#4ADE80]">
            {user.achievements?.length ?? 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Customization */}
        <form
          onSubmit={saveProfile}
          className="relative bg-[#111726] border border-[#BDD6E6]/25 p-7 space-y-5"
        >
          <CornerDecoration position="top-right" color="#DE8435" />
          <h2 className="font-display text-2xl font-bold text-[#F4EFE6]">
            Astronaut Suit Customization
          </h2>
          <OrnateDivider />

          <div>
            <label className="block font-condensed uppercase text-xs text-[#BDD6E6] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3 py-2 text-sm text-[#F4EFE6]"
            />
          </div>

          <div>
            <label className="block font-condensed uppercase text-xs text-[#BDD6E6] mb-2">
              Suit Color
            </label>
            <div className="flex flex-wrap gap-3">
              {SUIT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSuitColor(c)}
                  className={`w-9 h-9 rounded-full border-2 ${
                    suitColor === c ? "border-[#DE8435] scale-110" : "border-white/20"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block font-condensed uppercase text-xs text-[#BDD6E6] mb-2">
              Helmet Visor Tint
            </label>
            <div className="flex flex-wrap gap-3">
              {VISOR_TINTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setVisorTint(c)}
                  className={`w-9 h-9 rounded-full border-2 ${
                    visorTint === c ? "border-white scale-110" : "border-white/20"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block font-condensed uppercase text-xs text-[#BDD6E6] mb-1.5">
              Callsign Badge
            </label>
            <input
              type="text"
              maxLength={12}
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full bg-[#070B14] border border-[#BDD6E6]/25 px-3 py-2 text-sm text-[#F4EFE6]"
            />
          </div>

          {savedMsg && <p className="text-xs text-[#4ADE80]">{savedMsg}</p>}

          <ButtonDnd type="submit" label="Save Suit Loadout" />
        </form>

        {/* Inventory & Achievements */}
        <div className="bg-[#111726] border border-[#BDD6E6]/25 p-7 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4EFE6]">Inventory &amp; Pantry</h2>
            <OrnateDivider />
            {user.inventory?.length ? (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {user.inventory.map((item: { id: string; name: string; quantity: number; category: string }) => (
                  <div key={item.id} className="bg-[#070B14] border border-[#BDD6E6]/15 p-3 flex justify-between items-center">
                    <div>
                      <p className="text-sm text-[#F4EFE6] font-medium">{item.name}</p>
                      <span className="text-[10px] uppercase tracking-wider text-[#BDD6E6]/60">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-display text-lg text-[#DE8435]">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#BDD6E6]/70 mt-3">
                Your lunar pantry is empty. Enter the 3D settlement to forage ingredients!
              </p>
            )}
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-[#F4EFE6]">Unlocked Achievements</h3>
            {user.achievements?.length ? (
              <ul className="mt-3 space-y-2">
                {user.achievements.map((a: { id: string; title: string }) => (
                  <li key={a.id} className="text-sm text-[#4ADE80] bg-[#070B14] border border-[#4ADE80]/25 px-3 py-2">
                    ★ {a.title}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#BDD6E6]/70 mt-2">
                Cook a dish or complete Paati&apos;s mission to unlock your first badge.
              </p>
            )}
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-[#F4EFE6]">Daily &amp; Weekly Orders</h3>
            <div className="mt-3 space-y-2.5">
              {DAILY_WEEKLY_MISSIONS.map((m) => (
                <div key={m.id} className="bg-[#070B14] border border-[#BDD6E6]/20 p-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-condensed uppercase tracking-wider text-[#DE8435]">
                      {m.cadence}
                    </span>
                    <p className="text-sm font-bold text-[#F4EFE6]">{m.title}</p>
                    <p className="text-xs text-[#BDD6E6]/75">{m.description}</p>
                  </div>
                  <span className="text-xs font-mono text-[#FBBF24] shrink-0">+{m.rewardXp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
