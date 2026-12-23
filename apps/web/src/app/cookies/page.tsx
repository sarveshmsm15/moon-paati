import React from "react";
import Link from "next/link";

export default function CookiesPage() {
  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#E61A66] text-[#212121]">
      <article className="max-w-3xl mx-auto bg-[#F9F9ED] border-4 border-[#212121] rounded-3xl p-8 sm:p-10 space-y-6 shadow-[0_8px_0_0_#212121]">
        <span className="inline-block px-4 py-1 rounded-full bg-[#FFE14C] border-2 border-[#212121] font-display text-xs font-bold uppercase">
          Tracking Transparency
        </span>
        <h1 className="sp-headline text-3xl sm:text-4xl text-[#212121]">
          Cookie Policy
        </h1>
        <p className="text-sm sm:text-base text-[#212121]/90">
          MOON PAATI uses minimal essential cookies and browser storage to keep your experience smooth, secure, and fast.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">1. Essential Cookies &amp; Storage</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-[#212121]/90">
            <li><strong>Session Cookie (<code>mp_session</code>):</strong> HTTP-only HMAC-signed cookie used solely to keep signed-in players authenticated.</li>
            <li><strong>Consent Preference (<code>mp_cookie_consent</code>):</strong> Stored in <code>localStorage</code> so we remember your cookie choice.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">2. Optional Preferences &amp; Third-Party Embeds</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            No advertising trackers or third-party behavioral cookies are currently enabled. External Google Fonts requests may transmit standard browser headers to Google servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-[#212121]">3. Managing or Clearing Consent</h2>
          <p className="text-sm sm:text-base text-[#212121]/90">
            You can update or clear your consent choice anytime using the keyboard-accessible <strong>Clear Cookie Consent</strong> control in the site footer or your browser&apos;s site storage settings.
          </p>
        </section>

        <div className="pt-4 border-t-2 border-[#212121]/15 flex flex-wrap gap-4 text-xs font-display font-bold uppercase">
          <Link href="/privacy" className="underline hover:text-[#E61A66]">Privacy Policy</Link>
          <Link href="/terms" className="underline hover:text-[#E61A66]">Terms &amp; Conditions</Link>
          <Link href="/refund" className="underline hover:text-[#E61A66]">Refund Policy</Link>
        </div>
      </article>
    </main>
  );
}
