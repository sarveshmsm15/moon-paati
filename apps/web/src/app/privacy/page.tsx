import React from "react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#E61A66] text-[#212121]">
      <article className="max-w-3xl mx-auto bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 sm:p-10 space-y-6 shadow-[0_8px_0_0_#212121]">
        <span className="inline-block px-4 py-1 rounded-full bg-[#FFD400] border-2 border-[#212121] font-display text-xs font-bold uppercase">
          Legal &amp; Data Protection
        </span>
        <h1 className="sp-headline text-3xl sm:text-4xl text-[#212121]">
          Privacy Policy
        </h1>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#212121]/70">
          Operated by{" "}
          <a
            href="https://wildariontechnologies.win/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-bold text-[#212121] hover:text-[#E61A66]"
          >
            Wildarion Technologies
          </a>{" "}
          • Last updated: December 23, 2026
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">1. What User Data We Collect</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-[#212121]/90">
            <li><strong>Account Information:</strong> Email address, username, display name, and scrypt-hashed password (never stored in plaintext).</li>
            <li><strong>Gameplay State:</strong> Inventory items, mission progress, XP, Lunar Coins, mini-game high scores, and astronaut customization choices.</li>
            <li><strong>Local Preferences:</strong> Cookie consent choices and guest inventory saved in your browser&apos;s <code>localStorage</code> when playing without an account.</li>
          </ul>
          <p className="text-sm text-[#212121]/85">
            Private account emails are never exposed to other players or public leaderboards.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">2. How We Use &amp; Protect Data</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            We use account and gameplay data solely to authenticate your session, persist your progress across visits, prevent cheating via server-side validation, and power public leaderboards using display names only.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">3. Third-Party Embeds &amp; Services</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-[#212121]/90">
            <li><strong>Google Fonts:</strong> Serves display typography (<em>Fredoka</em> and <em>Plus Jakarta Sans</em>). Standard browser request metadata (such as IP address) may be processed by Google under their privacy terms.</li>
            <li><strong>GitHub Pages Hosting:</strong> Serves static site assets and enforces HTTPS delivery.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">4. Your Rights &amp; Applicable Laws</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            Depending on your jurisdiction (including India&apos;s DPDP Act, GDPR, or CCPA where applicable), you may request access, correction, export, or deletion of your account data by contacting{" "}
            <a href="https://wildariontechnologies.win/" target="_blank" rel="noopener noreferrer" className="underline font-bold">
              Wildarion Technologies
            </a>.
          </p>
        </section>

        <div className="pt-4 border-t-2 border-[#212121]/15 flex flex-wrap gap-4 text-xs font-display font-bold uppercase">
          <Link href="/terms" className="underline hover:text-[#E61A66]">Terms &amp; Conditions</Link>
          <Link href="/cookies" className="underline hover:text-[#E61A66]">Cookie Policy</Link>
          <Link href="/refund" className="underline hover:text-[#E61A66]">Refund Policy</Link>
        </div>
      </article>
    </main>
  );
}
