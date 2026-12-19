"use client";

import Link from "next/link";
import { openCookiePreferences } from "@/components/marketing/footer";

const cookies = [
  {
    name: "closeai-access, closeai-access.*",
    purpose: "Keep you signed in. Supabase may split the session across several cookies.",
    duration: "Up to 400 days",
  },
  {
    name: "archived_chats",
    purpose: "Remember which chats you archived.",
    duration: "1 Year",
  },
  {
    name: "temporary_chats",
    purpose: "Hide temporary chat IDs from the history list in this browser.",
    duration: "1 Year",
  },
  {
    name: "feedback_response",
    purpose: "Show which messages you rated up or down.",
    duration: "1 Year",
  },
  {
    name: "guest_card",
    purpose: "Remember when a guest dismisses a prompt.",
    duration: "1 Year",
  },
  {
    name: "sidebar_open, st_w_*",
    purpose: "Remember the sidebar state and shared chat title width when functional cookies are enabled.",
    duration: "1 Year",
  },
];

const browserHelp = [
  ["Chrome", "https://support.google.com/chrome/answer/95647"],
  ["Edge", "https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"],
  ["Safari", "https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac"],
  ["Firefox", "https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox"],
  ["Opera", "https://help.opera.com/latest/web-preferences/#cookies"],
];

export default function CookiesPage() {
  return (
    <article className="w-full min-w-0 py-12 sm:py-16">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-foreground sm:mb-6 sm:text-5xl">
        Cookie Policy
      </h1>
      <p className="mb-8 text-base text-muted-foreground sm:mb-12">
        Last updated on <time dateTime="2026-12-18">December 18, 2026</time>
      </p>
      <div className="space-y-8 text-base leading-relaxed text-muted-foreground sm:space-y-12 sm:text-lg sm:leading-relaxed [&_strong]:font-medium [&_strong]:text-foreground">
        <div className="space-y-4">
          <p>
            CloseAI uses cookies and browser storage to keep you signed in, remember your
            choices and carry information between pages. Our{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/policy/privacy">privacy policy</Link> explains how we handle your
            account, conversations and uploads.
          </p>
          {/* <button
            type="button"
            onClick={openCookiePreferences}
            className="rounded-full bg-foreground px-4 h-10 text-base font-medium text-background hover:opacity-90 active:opacity-60 transition-colors"
          >
            Manage Cookies
          </button> */}
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Your cookie choices</h2>
          <p>
            Choose <strong>reject non-essential</strong> on the banner to turn off all four
            optional categories. To choose individually, open <strong>manage cookies</strong>,
            adjust the switches and select <strong>save preferences</strong>. When the banner
            returns, select <strong>Accept</strong> to apply your choices. If all four switches
            are on, the button reads <strong>Accept all</strong>. You can change your choices
            at any time from the footer.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Functional cookies:</strong> Remember how you arranged the chat interface.</li>
            <li><strong>Analytics:</strong> Records whether you allow measurement of site usage.</li>
            <li><strong>Marketing:</strong> Records whether you allow measurement of campaign results.</li>
            <li><strong>Personalized:</strong> Records whether you allow marketing tailored to you.</li>
          </ul>
          <p>
            Turning off functional cookies removes the sidebar and title-width cookies.
            The banner leaves sign-in and chat cookies in place. It also leaves preferences
            you set directly in the app, such as your theme and custom instructions, in browser storage.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Cookies on CloseAI</h2>
          <p>
            A cookie is a small record that your browser sends with matching requests.
            These are the main cookies CloseAI may set, depending on the features you use.
            An asterisk stands for a variable part of the name. Updating a cookie can restart
            its lifetime, and signing out or clearing site data can remove it earlier.
          </p>
          <dl className="divide-y divide-border border-y border-border text-base">
            {cookies.map(({ name, duration, purpose }) => (
              <div key={name} className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_1.6fr_8rem] sm:gap-6">
                <dt className="font-medium text-foreground [overflow-wrap:anywhere]">{name}</dt>
                <dd>{purpose}</dd>
                <dd className="text-sm sm:text-base"><span className="sr-only">Duration </span>{duration}</dd>
              </div>
            ))}
          </dl>
          <p>
            The temporary chat cookie contains identifiers. Clearing it may make conversations
            visible again. To remove a saved conversation, delete it from your chat history.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Local and session storage</h2>
          <p>
            Local storage keeps information in this browser until the app or browser removes it
            or you clear site data. CloseAI reads these entries when you use the related feature.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Cookie choices:</strong> We save that you made a choice in <code>closeai-cookie-choice</code>{" "}
              and store your selections in <code>data-pref-functional-cookies</code>,{" "}
              <code>data-pref-analytics</code>, <code>data-pref-marketing-measurement</code> and{" "}
              <code>data-pref-personalized-marketing</code>. These entries record your choices,
              including refusals.
            </li>
            <li>
              <strong>Settings:</strong> Local storage can hold appearance, language, dictation,
              notification and personalization settings, including custom instructions. The
              separate model improvement and ad personalization switches use{" "}
              <code>data-pref-improve-model</code> and <code>data-pref-personalize-ads</code>.
            </li>
            <li>
              <strong>Shared chats:</strong> The browser may also store a shared chat’s title
              and its width in <code>shared_title_*</code> entries, even when layout cookies are off.
            </li>
          </ul>
          <p>
            Session storage can carry a pending prompt, selected model and attachment details
            into a new chat. The chat page removes these entries as it reads them. Any remaining
            entries normally expire when you close the tab.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Payments</h2>
          <p>
            When you open Stripe checkout or the billing portal, Stripe may use cookies such as{" "}
            <code>__stripe_mid</code> and <code>__stripe_sid</code> to detect fraud.
            Stripe manages those cookies. See stripe’s{" "}
            <a className="text-foreground hover:opacity-90 transition-all" href="https://stripe.com/legal/cookies-policy">cookie policy</a>{" "}
            for current names, purposes and lifetimes.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Browser controls</h2>
          <p>
            Your choices apply to this browser on this device. Clearing site data may sign you
            out, reset your preferences and bring back the banner. It does not delete your
            account or files stored on our servers. For instructions, select your browser.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-base">
            {browserHelp.map(([name, href]) => (
              <li key={name}>
                <a className="text-foreground hover:opacity-90 transition-all" href={href} target="_blank" rel="noopener noreferrer">{name}</a>
              </li>
            ))}
          </ul>
          <p>
            For any queries about browser storage or your choices,{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/company/contact">contact us</Link>.
          </p>
        </section>
      </div>
    </article>
  );
}
