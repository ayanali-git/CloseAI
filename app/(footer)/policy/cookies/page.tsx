"use client";

import Link from "next/link";
import { openCookiePreferences } from "@/components/marketing/footer";

type CookieRow = {
  source: string;
  name: string;
  duration: string;
  purpose: string;
  domain: string;
};

function CookieTable({ rows }: { rows: CookieRow[] }) {
  return (
    <div className="mt-4 sm:mt-6 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-base border-collapse">
        <thead>
          <tr className="border-b border-border">
            <th className="py-3 pr-4 font-medium text-foreground">Source</th>
            <th className="py-3 pr-4 font-medium text-foreground">Cookie</th>
            <th className="py-3 pr-4 font-medium text-foreground">Duration</th>
            <th className="py-3 pr-4 font-medium text-foreground">Purpose</th>
            <th className="py-3 font-medium text-foreground">Domain</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.source}-${row.name}`} className="border-b border-border/80">
              <td className="py-3 pr-4 align-top">{row.source}</td>
              <td className="py-3 pr-4 align-top font-medium text-foreground">{row.name}</td>
              <td className="py-3 pr-4 align-top">{row.duration}</td>
              <td className="py-3 pr-4 align-top">{row.purpose}</td>
              <td className="py-3 align-top">{row.domain}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const necessaryCookies: CookieRow[] = [
  {
    source: "CloseAI",
    name: "closeai-access",
    duration: "30 days",
    purpose: "User authentication",
    domain: "CloseAI websites",
  },
  {
    source: "CloseAI",
    name: "closeai-access.*",
    duration: "30 days",
    purpose: "User authentication",
    domain: "CloseAI websites",
  },
  {
    source: "CloseAI",
    name: "archived_chats",
    duration: "1 year",
    purpose: "Service functionality",
    domain: "CloseAI websites",
  },
  {
    source: "CloseAI",
    name: "temporary_chats",
    duration: "1 year",
    purpose: "Service functionality",
    domain: "CloseAI websites",
  },
  {
    source: "CloseAI",
    name: "feedback_response",
    duration: "1 year",
    purpose: "Service functionality",
    domain: "CloseAI websites",
  },
  {
    source: "Stripe",
    name: "__stripe_mid",
    duration: "1 year",
    purpose: "Payment",
    domain: "CloseAI websites",
  },
  {
    source: "Stripe",
    name: "__stripe_sid",
    duration: "30 min",
    purpose: "Payment",
    domain: "CloseAI websites",
  },
];

const functionalCookies: CookieRow[] = [
  {
    source: "CloseAI",
    name: "sidebar_open",
    duration: "1 year",
    purpose: "Remember layout preferences",
    domain: "CloseAI websites",
  },
  {
    source: "CloseAI",
    name: "st_w_*",
    duration: "1 year",
    purpose: "Remember layout preferences",
    domain: "CloseAI websites",
  },
];

const analyticsCookies: CookieRow[] = [
  {
    source: "CloseAI",
    name: "data-pref-analytics",
    duration: "Until cleared",
    purpose: "Analytics consent",
    domain: "This browser",
  },
];

const marketingCookies: CookieRow[] = [
  {
    source: "CloseAI",
    name: "data-pref-marketing-measurement",
    duration: "Until cleared",
    purpose: "Marketing measurement consent",
    domain: "This browser",
  },
  {
    source: "CloseAI",
    name: "data-pref-personalized-marketing",
    duration: "Until cleared",
    purpose: "Personalized marketing consent",
    domain: "This browser",
  },
];

export default function CookiesPage() {
  return (
    <div className="py-12 sm:py-16 w-full min-w-0">
      <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4 sm:mb-6">
        Cookie Policy
      </h1>
      <div className="text-base sm:text-base text-muted-foreground mb-8 sm:mb-12">
        Last updated: December 17, 2026
      </div>

      <div className="space-y-8 sm:space-y-12 text-base sm:text-lg text-muted-foreground leading-relaxed">
        <section>
          <p>
            This Cookie Policy describes what kinds of cookies and similar technologies CloseAI uses in
            connection with our Services (as defined in our{" "}
            <Link href="/policy/privacy" className="text-foreground hover:opacity-90 transition-all">
              privacy policy
            </Link>
            ), and how you can manage them. This Cookie Policy does not address how we process your
            personal information outside of our usage of cookies. To learn more about how we process your
            personal information, please read our{" "}
            <Link href="/policy/privacy" className="text-foreground hover:opacity-90 transition-all">
              privacy policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Types of cookies
          </h2>
          <p>
            Cookies are small text files that may be placed on your device when you interact with online
            services. They can help websites remember details about your visit, such as your preferred
            language or when you logged in, which can enhance your experience on subsequent visits.
            Cookies can also be used for other purposes, such as troubleshooting errors, better
            understanding service usage, and supporting marketing efforts. Cookies set directly by us are
            called first-party cookies. We also use third-party cookies, which originate from a domain
            different from the one you are currently visiting. Similar technologies, such as pixels, web
            beacons, sharing of device IDs and other identifiers via APIs or local storage, can also be
            used for these purposes. For simplicity, we also refer to these technologies as “cookies” in
            this Cookie Policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Necessary cookies
          </h2>
          <p>
            These cookies are required to operate our Services. For example, they allow us to
            authenticate users or enable specific features within the Services, including for security
            purposes.
          </p>
          <CookieTable rows={necessaryCookies} />
          <p className="mt-4 text-base sm:text-base">
            Please note that the specific cookies and similar technologies we use may vary depending on
            your region, the Services you use, and your privacy choices.
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Functional cookies
          </h2>
          <p>
            These cookies remember layout preferences, such as whether your sidebar is open, so the
            Services look the way you left them.
          </p>
          <CookieTable rows={functionalCookies} />
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Analytics cookies
          </h2>
          <p>
            These cookies help us understand how our Services perform and are used, such as the number of
            users, and how they interact with our Services.
          </p>
          <CookieTable rows={analyticsCookies} />
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Marketing performance cookies
          </h2>
          <p>
            These cookies help us support and understand the efficacy of our marketing efforts, such as
            measuring the performance of marketing campaigns to enhance the Services’ visibility. You can
            choose separately whether to allow campaign measurement and personalized marketing.
          </p>
          <CookieTable rows={marketingCookies} />
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Managing cookies
          </h2>
          <p className="mb-3 sm:mb-4">
            Depending on applicable law, you may be able to choose which cookies are used when using our
            Services. You can access your cookie settings on this site anytime. Your web browser may also
            allow you to manage your cookie preferences, including to delete and disable cookies. You can
            take a look at the help section of your web browser or follow the links below to understand
            your options.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-base sm:text-base mb-3 sm:mb-4">
            <li>
              <a
                href="https://support.google.com/chrome/answer/95647"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:opacity-90 transition-all"
              >
                Chrome
              </a>
            </li>
            <li>
              <a
                href="https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:opacity-90 transition-all"
              >
                Edge
              </a>
            </li>
            <li>
              <a
                href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:opacity-90 transition-all"
              >
                Safari
              </a>
            </li>
            <li>
              <a
                href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:opacity-90 transition-all"
              >
                Firefox
              </a>
            </li>
            <li>
              <a
                href="https://help.opera.com/latest/web-preferences/#cookies"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:opacity-90 transition-all"
              >
                Opera
              </a>
            </li>
          </ul>
          <p className="mb-3 sm:mb-4">
            Please note that changes you make to your cookie settings may affect the availability or
            functionality of the Services. Cookies listed as “Necessary” are required for the Services to
            function and cannot be disabled.
          </p>
          <p className="mb-6">
            Cookie settings are device and browser specific, so you will need to set cookie preferences
            for each device’s browser,{" "}
            <button
              type="button"
              onClick={openCookiePreferences}
              className="text-foreground hover:opacity-90 transition-all"
              >
              manage cookies
            </button>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 sm:mb-4">
            Additional information
          </h2>
          <p className="mb-3 sm:mb-4">
            For additional information about cookies, including how to see what cookies have been set on
            your device and how to manage and delete them, please visit{" "}
            <a
              href="https://www.allaboutcookies.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:opacity-90 transition-all"
            >
              www.allaboutcookies.org
            </a>{" "}
            and{" "}
            <a
              href="https://www.youronlinechoices.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:opacity-90 transition-all"
            >
              www.youronlinechoices.eu
            </a>
            .
          </p>
          <p>
            You can send any questions regarding cookies through our{" "}
            <Link href="/company/contact" className="text-foreground hover:opacity-90 transition-all">
              contact us
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
