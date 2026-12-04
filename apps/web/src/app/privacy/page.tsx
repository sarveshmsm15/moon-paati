import React from "react";
import { OrnateDivider } from "@/components/ui/OrnateDivider";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 max-w-3xl mx-auto space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#F4EFE6]">Privacy Policy &amp; Terms</h1>
      <OrnateDivider />
      <p className="text-sm text-[#BDD6E6] leading-relaxed">
        MOON PAATI stores only the account details required for gameplay persistence (email, username,
        display name, encrypted password hash, inventory, mission progress, and mini-game scores).
        Private account emails are never exposed to other players or public leaderboards.
      </p>
      <p className="text-sm text-[#BDD6E6] leading-relaxed">
        Multiplayer rooms use ephemeral server-generated room codes (`MP-XXXXXX`) and rate-limited
        chat. All progression rewards are validated server-side.
      </p>
    </main>
  );
}
