import React from "react";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#000015] text-white">
      <div className="max-w-3xl mx-auto bg-[#151026] border border-white/10 rounded-3xl p-8 sm:p-10 space-y-6">
        <p className="font-orbitron uppercase tracking-[0.24em] text-xs font-bold text-[#D91F40]">
          Settlement Charter
        </p>
        <h1 className="section-title section-title--small text-white">
          Privacy Policy &amp; Terms
        </h1>
        <p className="roboto-16 text-white/75 leading-relaxed">
          MOON PAATI stores only the account details required for gameplay persistence (email,
          username, display name, encrypted password hash, inventory, mission progress, and
          mini-game scores). Private account emails are never exposed to other players or public
          leaderboards.
        </p>
        <p className="roboto-16 text-white/75 leading-relaxed">
          All progression rewards, XP, and Lunar Coins are validated server-side.
        </p>
      </div>
    </main>
  );
}
