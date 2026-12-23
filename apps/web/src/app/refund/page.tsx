import React from "react";
import Link from "next/link";

export default function RefundPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#E61A66] text-[#212121]">
      <article className="max-w-3xl mx-auto bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 sm:p-10 space-y-6 shadow-[0_8px_0_0_#212121]">
        <span className="inline-block px-4 py-1 rounded-full bg-[#FFB0B5] border-2 border-[#212121] font-display text-xs font-bold uppercase">
          Purchases &amp; Billing
        </span>
        <h1 className="sp-headline text-3xl sm:text-4xl text-[#212121]">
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
