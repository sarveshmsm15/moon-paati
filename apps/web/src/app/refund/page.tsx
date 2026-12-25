import React from "react";
import Link from "next/link";

export default function RefundPage() {
  return (
    <main className="min-h-screen pt-36 pb-20 px-5 sm:px-8 bg-[#0f0f0f] text-white">
      <article className="max-w-3xl mx-auto bg-white text-black border-2 border-black rounded-[6px] p-8 sm:p-10 space-y-6">
        <span className="inline-block px-3 py-1 rounded-[3px] bg-[#fda1c5] border border-black rc-technical text-[11px]">
          // Purchases &amp; Billing
        </span>
        <h1 className="rc-h2 text-4xl sm:text-5xl text-black">
          Refund Policy
        </h1>
        <p className="text-sm sm:text-base text-[#212121]/90">
          MOON PAATI is currently <strong>free to play</strong> with no paid subscriptions, real-money microtransactions, or checkout flows enabled. In-game Lunar Coins and XP are earned strictly through gameplay.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">Future Paid Items</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            If optional paid cosmetic items or digital passes are introduced in the future by{" "}
            <a href="https://wildariontechnologies.win/" target="_blank" rel="noopener noreferrer" className="underline font-bold">
              Wildarion Technologies
            </a>
            , eligible accidental or defective digital purchases will be reviewed within 7 days of purchase in accordance with applicable consumer protection laws.
          </p>
        </section>

        <div className="pt-4 border-t-2 border-[#212121]/15 flex flex-wrap gap-4 text-xs font-display font-bold uppercase">
          <Link href="/privacy" className="underline hover:text-[#E61A66]">Privacy Policy</Link>
          <Link href="/terms" className="underline hover:text-[#E61A66]">Terms &amp; Conditions</Link>
          <Link href="/cookies" className="underline hover:text-[#E61A66]">Cookie Policy</Link>
        </div>
      </article>
    </main>
  );
}
