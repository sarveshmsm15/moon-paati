import React from "react";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#E61A66] text-[#212121]">
      <div className="max-w-3xl mx-auto bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 sm:p-10 space-y-6 shadow-[0_8px_0_0_#212121]">
        <span className="inline-block px-4 py-1 rounded-full bg-[#FFD400] border-2 border-[#212121] font-display text-xs font-bold uppercase">
          Settlement Charter
        </span>
        <h1 className="sp-headline text-3xl sm:text-4xl text-[#212121]">
          Privacy Policy &amp; Terms
        </h1>
        <p className="text-sm sm:text-base font-medium text-[#212121]/85 leading-relaxed">
          MOON PAATI stores only the account details required for gameplay persistence (email,
          username, display name, encrypted password hash, inventory, mission progress, and
          mini-game scores). Private account emails are never exposed to other players or public
          leaderboards.
        </p>
        <p className="text-sm sm:text-base font-medium text-[#212121]/85 leading-relaxed">
          All progression rewards, XP, and Lunar Coins are validated server-side.
        </p>
      </div>
    </main>
  );
}
