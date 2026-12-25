import React from "react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen pt-36 pb-20 px-5 sm:px-8 bg-[#0f0f0f] text-white">
      <article className="max-w-3xl mx-auto bg-white text-black border-2 border-black rounded-[6px] p-8 sm:p-10 space-y-6">
        <span className="inline-block px-3 py-1 rounded-[3px] bg-[#7ec3f7] border border-black rc-technical text-[11px]">
          // Legal Agreement
        </span>
        <h1 className="rc-h2 text-4xl sm:text-5xl text-black">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#212121]/70">
          MOON PAATI • Built by{" "}
          <a href="https://wildariontechnologies.win/" target="_blank" rel="noopener noreferrer" className="underline font-bold text-[#212121]">
            Wildarion Technologies
          </a>
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">1. Acceptance of Terms</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            By accessing or playing MOON PAATI, you agree to these Terms &amp; Conditions and all applicable local laws and regulations. If you do not agree, please discontinue use of the site.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">2. Fair Play &amp; Accounts</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            You are responsible for keeping your account credentials secure. Exploiting bugs, automating requests, tampering with scores, or abusing other players in future multiplayer modes is prohibited.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">3. Intellectual Property &amp; Third-Party Images</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            MOON PAATI original code, branding, 3D Blender assets, and gameplay designs are owned by Wildarion Technologies. Historical public-domain space imagery (such as NASA/Apollo lunar photography) remains the property of its respective rights holders and is used in accordance with applicable copyright and local laws. If you believe any asset infringes your rights, please notify Wildarion Technologies for prompt review and removal.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">4. Limitation of Liability</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            The service is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability. Wildarion Technologies reserves the right to update features, reset test leaderboards, or revise these terms.
          </p>
        </section>

        <div className="pt-4 border-t-2 border-[#212121]/15 flex flex-wrap gap-4 text-xs font-display font-bold uppercase">
          <Link href="/privacy" className="underline hover:text-[#E61A66]">Privacy Policy</Link>
          <Link href="/cookies" className="underline hover:text-[#E61A66]">Cookie Policy</Link>
          <Link href="/refund" className="underline hover:text-[#E61A66]">Refund Policy</Link>
        </div>
      </article>
    </main>
  );
}
