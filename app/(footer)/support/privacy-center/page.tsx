"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Fingerprint,
  FolderLock,
  LifeBuoy,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sparkles,
  UserRoundCog,
} from "lucide-react";
import { AnimatedChevron } from "@/components/ui/animated";
import {
  PrivacyCenterModal,
  PrivacyResources,
  type PrivacyTopic,
} from "@/components/modals/privacy-center-modal";
import { useModalTheme } from "@/hooks/use-modal-theme";
import { settingsHashFor } from "@/lib/settings-hash";
import { cn } from "@/lib/utils";

function GuideGrid() {
  return (
    <svg viewBox="0 0 160 160" className="absolute inset-0 w-full h-full text-white" fill="none">
      <path
        d="M16 0v160M48 0v160M80 0V48M80 112V160M112 0v160M144 0v160M0 16h160M0 48h160M0 80H48M112 80H160M0 112h160M0 144h160"
        stroke="currentColor"
        strokeOpacity=".12"
      />
      <path d="M0 48h48v32H0zM80 16h32v32H80zM48 112h32v32H48z" fill="currentColor" opacity=".08" />
      <path
        d="M48 16h.1M80 16h.1M16 48h.1M48 48h.1M112 48h.1M144 80h.1M48 112h.1M112 112h.1M16 144h.1M80 144h.1"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const guides: PrivacyTopic[] = [
  {
    icon: Sparkles,
    title: "Essentials",
    description: "Basics of using our web interface and features.",
    artwork: "bg-[radial-gradient(ellipse_at_20%_15%,#ffffff55,transparent_50%),linear-gradient(90deg,#2d9bfd,#58bdf5_48%,#e3c383)]",
    resources: [
      { label: "Essentials in Help Center", href: "/support/help-center?category=getting-started" },
    ],
    faqs: [
      {
        question: "Can I use generated content for commercial purposes?",
        answer:
          "Yes. You retain full ownership rights to all text, images, code snippets, and creative content you generate on the platform, subject to our standard Terms of Use. You are welcome to use generated material for client deliverables, published products, advertising campaigns, and enterprise software.",
      },
      {
        question: "How do I create an account and start a new conversation?",
        answer:
          "To get started, click the 'Sign Up' button on the homepage and register using your email address, Google, or GitHub account. Once authenticated, you will be taken directly to the main workspace. Type your prompt or question in the input bar at the bottom and press Enter to start your first conversation.",
      },
      {
        question: "What file formats can I upload for analysis in chat?",
        answer:
          "CloseAI supports analyzing documents, code repositories, spreadsheets, and image assets. You can drag and drop or upload PDF, TXT, DOCX, CSV, JSON, PNG, and JPEG files directly into the prompt bar. Our multimodal models extract text, summarize contents, answer complex queries, and visualize tabular data.",
      },
      {
        question: "How do I organize, rename, or share my conversation threads?",
        answer:
          "All your previous chats are automatically saved in the left sidebar sorted chronologically. Hover over any thread to rename its title or delete it. You can also generate a secure public view-only link to share helpful discussions and code snippets with team members or clients.",
      },
    ],
  },
  {
    icon: LifeBuoy,
    title: "Support",
    description: "Solutions for common errors and technical issues.",
    artwork: "bg-[radial-gradient(ellipse_at_20%_15%,#ffffff55,transparent_50%),linear-gradient(90deg,#128bf7,#7ec9e8_42%,#ee810d)]",
    resources: [
      { label: "Support in Help Center", href: "/support/help-center?category=troubleshooting" },
    ],
    faqs: [
      {
        question: "What should I do if my request times out or fails to load?",
        answer:
          "If you experience a network timeout, check your internet connection and verify that firewall proxies or content filters are not blocking CloseAI endpoints. You can also inspect system health on our Status page. If problems persist, try opening a private browsing window or clearing your browser's local cache.",
      },
      {
        question: "What should I do if I experience slow responses or errors?",
        answer:
          "If you experience intermittent delays or a temporary 429 rate limit error, wait a few seconds and retry your request. You can also check our status page for any scheduled maintenance. For mission-critical workloads, upgrading to Plus or Pro provides priority compute routing and dedicated high-throughput pipelines.",
      },
      {
        question: "What should I do if the AI stops generating or cuts off mid-response?",
        answer:
          "If a response truncates due to token generation limits or intermittent packet loss, simply type 'continue' in the input bar and the model will seamlessly resume from where it left off. Alternatively, click the 'Regenerate' button next to the assistant's message to produce a fresh, uninterrupted answer.",
      },
      {
        question: "Why am I seeing a 'Failed to fetch' or 'WebSocket disconnected' message?",
        answer:
          "This error usually indicates a temporary network hiccup, aggressive browser extension (such as script blockers), or strict corporate VPN firewall blocking streaming WebSockets. Try pausing ad blockers, checking our Status page, or switching to an alternate network connection to restore streaming.",
        },
      ],
    },
    {
      icon: ShieldCheck,
      title: "Security",
      description: "Data protection, encryption standards and compliance.",
      artwork: "bg-[radial-gradient(ellipse_at_80%_20%,#ffffff44,transparent_52%),linear-gradient(90deg,#0966b8,#00a5d6_55%,#b8e7ff)]",
      resources: [
        { label: "Security in Help Center", href: "/support/help-center?category=privacy" },
      ],
      faqs: [
        {
          question: "How is my personal and organizational data protected at CloseAI?",
          answer:
            "Security and privacy are core to our architecture. All customer communications are encrypted in transit using TLS 1.3, and data stored at rest is secured with AES-256 encryption. We employ strict role-based access controls, zero-trust network boundaries, regular third-party penetration testing, and continuous vulnerability monitoring across our systems.",
        },
        {
          question: "Are my chat conversations or uploaded files used to train AI models?",
          answer:
            "No. By default, CloseAI does not use your private conversations, document uploads, or custom organizational prompts to train or improve our public foundation models without your explicit, opt-in consent. Business, Team, and Enterprise accounts benefit from contractual zero-data-retention and data isolation guarantees.",
        },
        {
          question: "What compliance standards and privacy regulations does CloseAI follow?",
          answer:
            "CloseAI adheres to global data protection laws and compliance frameworks, including the EU General Data Protection Regulation (GDPR), California Consumer Privacy Act (CCPA), and SOC 2 Type II security principles. We sign standard Data Processing Addendums (DPAs) for corporate accounts and offer regional compute residency upon request.",
        },
        {
          question: "How can I export my data or permanently delete my CloseAI account?",
          answer:
            "You have full ownership and control over your data. You can download an export of your conversation history, prompt logs, and account metadata anytime through Settings > Data Controls > Export Data. If you choose to delete your account, your profile and all associated data records are permanently expunged across all production and backup databases within 30 days.",
        },
      ],
    },
  {
    icon: Fingerprint,
    title: "Identities",
    description: "Brand marks, approved lockups and media permissions.",
    artwork: "bg-[radial-gradient(ellipse_at_80%_20%,#ffffff44,transparent_52%),linear-gradient(90deg,#2f8fb8,#81c1a5_52%,#d5c56a)]",
    resources: [
      { label: "Identities in Help Center", href: "/support/help-center?category=brand" },
    ],
    faqs: [
      {
        question: "Where can I download the official CloseAI logos and brand kit?",
        answer:
          "Official brand kit, including vector SVG logos, high-resolution PNGs, squircle app icons, and monochrome color palettes, are available for download on our Brand Guidelines page. Please always use our official files rather than redrawing or scraping third-party graphics.",
      },
      {
        question: "How should I format co-branding partner lockups with CloseAI?",
        answer:
          "Partner co-branding must strictly follow our approved horizontal lockup format: CloseAI | Partner Brand. Both marks should share optical balance and visual weight, separated by a thin hairline vertical divider (#E5E5E5 or muted white on dark backgrounds). Logos must never be stacked vertically, distorted, or merged into compound symbols.",
      },
      {
        question: "Do I need permission to use the CloseAI brand on media or merchandise?",
        answer:
          "Standard editorial, press coverage, and educational references following our guidelines do not require advance written approval. However, commercial partnerships, marketing co-promotions, book publications, and physical merchandise require written permission. You can submit co-marketing requests to email.closeai@gmail.com.",
      },
      {
        question: "What are the rules regarding emblem clear space and color contrast?",
        answer:
          "The CloseAI geometric knot emblem requires clear space equal to at least 50% of its height around all boundaries to preserve visual integrity. Never alter the petal geometry, stretch the logo, or place it on busy textured backgrounds. Always choose the high-contrast black emblem on light surfaces and the pure white emblem on dark surfaces.",
      },
    ],
  },
];

const resources = [
  { label: "Privacy policy", href: "/support/privacy" },
  { label: "Submit a privacy request", href: "/company/contact" },
  { label: "Help Center", href: "/support/help-center" },
];

export default function PrivacyCenterPage() {
  const { isGuest } = useModalTheme();
  const [openOption, setOpenOption] = useState<string | null>(null);

  const topics: PrivacyTopic[] = [
    {
      icon: FolderLock,
      title: "You own the content you share",
      description: "You keep ownership of the prompts and files you share with CloseAI. You can review your ad and marketing preferences in Data settings.",
      artwork: "bg-[linear-gradient(35deg,#d6eadb,#9dc9de_44%,#9baee6_57%,#008ef8_72%)]",
      resources: [
        { label: "Ad personalization", settings: "data" },
        { label: "Essentials", href: "/support/help-center?category=essentials" },
      ],
    },
    {
      icon: ShieldCheck,
      title: "We secure your information",
      description: "CloseAI encrypts your information when you send it and while it is stored. Learn about these safeguards and how to protect your account.",
      artwork: "bg-[radial-gradient(ellipse_85%_170%_at_35%_100%,#b6a95d,transparent_55%),linear-gradient(110deg,#51add9,#8dccc0_58%,#0077d9_86%)]",
      resources: [
        isGuest
        ? { label: "Account and password help", href: "/support/help-center?category=billing" }
        : { label: "Password settings", settings: "password" },
        { label: "Support", href: "/support/help-center?category=support" },
      ],
    },
    {
      icon: UserRoundCog,
      title: "You control your data",
      description: "You can contact CloseAI to request a copy of your data, correct information or ask for deletion. Include what you want to change in your request.",
      artwork: "bg-[linear-gradient(150deg,#0095fa_35%,#53abf0_54%,#90cebf)]",
      resources: [
        { label: "Submit request", href: "/company/contact" },
        { label: "Security", href: "/support/help-center?category=security" },
      ],
    },
    {
      icon: SlidersHorizontal,
      title: "Improve the model for everyone",
      description: "You can turn “Improve the model for everyone” on or off in Data settings. CloseAI saves this preference in your current browser.",
      artwork: "bg-[radial-gradient(ellipse_at_0%_110%,#dfdfeb,transparent_35%),linear-gradient(118deg,#008aef,#009afa_53%,#9edfd5)]",
      resources: [
        { label: "Improve the model for everyone", settings: "data" },
        { label: "Identities", href: "/support/help-center?category=identities" },
      ],
    },
  ];

  const options = [
    {
      title: "Personalized chats & ads",
      icon: Smile,
      description: isGuest
        ? "You can change your ad preferences in this browser. Sign in to add custom instructions for your chats."
        : "Choose what CloseAI should know about you in Personalization. You can adjust ad preferences separately in Data settings.",
      actions: (
        <>
          {!isGuest && (
            <button
              type="button"
              className="font-normal text-foreground hover:opacity-90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
              onClick={() => window.location.assign(`/c${settingsHashFor("personalization")}`)}
            >
              Personalization
            </button>
          )}
          <button
            type="button"
            className="font-normal text-foreground hover:opacity-90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
            onClick={() =>
              window.location.assign(isGuest ? "/gc?auth=login" : `/c${settingsHashFor("data")}`)
            }
          >
            Ad preferences
          </button>
        </>
      ),
    },
    {
      title: "Chat privacy",
      icon: MessageCircle,
      description: isGuest
        ? "Guest chats stay out of your account history. Copy anything you want to keep before leaving a guest chat."
        : "Start a temporary chat to keep a conversation out of your history. To remove a saved chat, open its menu in the sidebar and choose Delete.",
      actions: (
        <Link
          className="font-normal text-foreground hover:opacity-90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
          href={isGuest ? "/gc" : "/c?tc=true"}
        >
          {isGuest ? "Guest chat" : "Temporary chat"}
        </Link>
      ),
    },
    {
      title: "Data use & access",
      icon: UserRoundCog,
      description: "Review your model improvement and marketing preferences for this browser. To ask about your data or request a copy, use the contact form.",
      actions: (
        <>
          <button
            type="button"
            className="font-normal text-foreground hover:opacity-90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
            onClick={() =>
              window.location.assign(isGuest ? "/gc?auth=login" : `/c${settingsHashFor("data")}`)
            }
          >
            Open Data settings
          </button>
          <Link
            className="font-normal text-foreground hover:opacity-90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
            href="/company/contact"
          >
            Contact support
          </Link>
        </>
      ),
    },
  ];

  return (
    <div className="py-12 sm:py-16 w-full min-w-0 text-foreground">
      <header className="text-center mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">Privacy center</h1>
        <p className="mt-3 sm:mt-4 text-base sm:text-xl text-muted-foreground">
          Clear answers about privacy and simple ways to stay in control.
        </p>
      </header>

      <section aria-labelledby="options-heading" className="mb-12 sm:mb-16">
        <h2 id="options-heading" className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Explore your options
        </h2>
        <div className="mt-2">
          {options.map(({ title, icon: Icon, description, actions }) => {
            const isOpen = openOption === title;
            return (
              <div
                key={title}
                className="p-2 border-b border-border/80 dark:border-white/10 last:border-b-0"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenOption(isOpen ? null : title)}
                  className={cn(
                    "group flex w-full items-center justify-between gap-4 px-3 py-2 text-left font-normal text-base rounded-xl hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                    isGuest ? "dark:hover:bg-[#404040]" : "dark:hover:bg-[#202020]"
                  )}
                >
                  <span className="flex items-center gap-4 min-w-0">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
                    {title}
                  </span>
                  <AnimatedChevron
                    open={isOpen}
                    size={20}
                    className="text-muted-foreground group-hover:text-foreground"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: {
                          type: "spring",
                          stiffness: 450,
                          damping: 32,
                          mass: 0.7,
                        },
                        opacity: { duration: 0.2 },
                      }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pt-2 pb-3 sm:pl-12">
                        <p className="leading-relaxed text-muted-foreground">{description}</p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm">{actions}</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="approach-heading" className="mb-12 sm:mb-16">
        <h2 id="approach-heading" className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Our privacy approaches
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic.title}>
              <PrivacyCenterModal topic={topic}>
                <button
                  type="button"
                  className={cn(
                    "group flex h-full w-full flex-col items-start rounded-2xl border border-border/80 dark:border-white/10 p-5 sm:p-6 sm:min-h-[176px] text-left text-base hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                    isGuest ? "dark:hover:bg-[#404040]" : "dark:hover:bg-[#202020]"
                  )}
                >
                  <topic.icon aria-hidden="true" className="mb-2 w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  {topic.title}
                </button>
              </PrivacyCenterModal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="learn-heading" className="mb-12 sm:mb-16">
        <h2 id="learn-heading" className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Learn and act
        </h2>
        <div className="mt-4 grid grid-cols-2 items-start sm:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-6">
          {guides.map((guide) => (
            <PrivacyCenterModal key={guide.title} topic={guide}>
              <button
                type="button"
                className="group w-full rounded-2xl text-left outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
              >
                <div aria-hidden="true" className="aspect-square overflow-hidden rounded-2xl">
                  <div className={cn("relative grid h-full place-items-center", guide.artwork)}>
                    <GuideGrid />
                    <guide.icon className="relative w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-medium leading-5 group-hover:opacity-90 transition-all">{guide.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">{guide.description}</p>
              </button>
            </PrivacyCenterModal>
          ))}
        </div>
      </section>

      <section aria-labelledby="resources-heading">
        <h2 id="resources-heading" className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Helpful for you
        </h2>
        <PrivacyResources resources={resources} isGuest={isGuest} />
      </section>
    </div>
  );
}
