"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { settingsHashFor } from "@/lib/settings-hash";

export default function TermsPage() {
  const { user } = useAuth();

  return (
    <article className="w-full min-w-0 py-12 sm:py-16">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-foreground sm:mb-6 sm:text-5xl">
        Terms of Use
      </h1>
      <p className="mb-8 text-base text-muted-foreground sm:mb-12">
        Last updated on <time dateTime="2026-12-18">December 18, 2026</time>
      </p>
      <div className="space-y-8 text-base leading-relaxed text-muted-foreground sm:space-y-12 sm:text-lg sm:leading-relaxed [&_strong]:font-medium [&_strong]:text-foreground">
        <p>
          These terms apply when you use the CloseAI website, chat, APIs and subscriptions.
          By using CloseAI, you agree to these terms. If you disagree, please stop using the services.
        </p>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">1. Your account</h2>
          <p>
            You can try chat as a guest user. An account lets you save conversations and manage a paid plan.
            Keep your sign-in details private, use accurate account information and{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/company/contact">contact us</Link> if someone else gains access to your account.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">2. Acceptable use</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Do not generate illegal, harmful or abusive content, or use CloseAI to deceive or harass others.</li>
            <li>Respect other people’s privacy and intellectual property rights.</li>
            <li>Do not bypass security controls, rate limits or plan restrictions, or access someone else’s account without permission.</li>
            <li>Do not use CloseAI outputs to develop competing models.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">3. Your content and AI responses</h2>
          <p>
            You keep your rights to the prompts, files and other material you submit. Only submit
            material you have permission to use. Our{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/policy/privacy">privacy policy</Link>{" "}
            explains how CloseAI uses your prompts and files to answer your requests.
            To learn what your browser remembers between visits and how to change those settings,
            see our{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/policy/cookies">cookie policy</Link>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">4. Uploads and sharing</h2>
          <p>
            An uploaded file may be accessible to anyone with its direct link. When you share a chat,
            message or response, anyone with the link can read and copy the shared content, including
            linked attachments. Review what you share and leave out confidential information.
            Deleting the original chat may leave shared copies and uploaded files available. If you shared something by mistake,{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/company/contact">contact us</Link>{" "}
            with the link and tell us which file or shared copy you want removed.

          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">5. Plans, billing and refunds</h2>
          <p>
            Our <Link className="text-foreground hover:opacity-90 transition-all" href="/product/plans">plans</Link> are designed to provide you with the features and usage limits that best suit your needs.
            Paid subscriptions renew automatically. Stripe bills the price shown at checkout in
            advance each month or year, depending on the billing period you select.
            If your plan specifies overage charges, those charges may apply when you exceed its limits.
          </p>
          <p>
            To cancel your subscription, open settings and select plans.
            Choose{" "}
            <a
              href={`/c${settingsHashFor("plans")}`}
              className="text-foreground hover:opacity-90 transition-all"
              onClick={(event) => {
                if (user) return;
                // A direct auth link would open the login modal on this policy page.
                event.preventDefault();
                window.location.assign("/gc?auth=login");
              }}
            >
              manage plan
            </a>{" "}
            and cancel before your next renewal.
            You can keep using paid features through the end of the prepaid period.
            Payments are non-refundable unless applicable law requires a refund.
            For a billing error, <Link className="text-foreground hover:opacity-90 transition-all" href="/company/contact">contact us</Link> with the date
            and amount of the charge. Please leave out your full card number.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">6. Suspension and termination</h2>
          <p>
            You can stop using CloseAI at any time. If you have a subscription, cancel it separately
            to stop future renewals. To the extent permitted by law, we may suspend or terminate
            your account immediately, without notice or liability, for any reason, including a
            breach of these terms. If you think we made a mistake, please{" "}
            <Link className="text-foreground hover:opacity-90 transition-all" href="/company/contact">contact us</Link> so we can review it.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">7. Privacy and updates</h2>
          <p>
            Our <Link className="text-foreground hover:opacity-90 transition-all" href="/policy/privacy">privacy policy</Link> explains how we handle your
            information, and our <Link className="text-foreground hover:opacity-90 transition-all" href="/policy/cookies">cookie policy</Link> explains what
            your browser stores and how to change your choices. We publish revisions to these
            terms here and mark the latest revision date at the top of the page.
          </p>
        </section>
      </div>
    </article>
  );
}
