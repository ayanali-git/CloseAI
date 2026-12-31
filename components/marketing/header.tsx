"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUp, ArrowLeft, X, ChevronLeft } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { EASE_DRAWER } from "@/lib/ease";
import { CloseAIIcon } from "@/components/brand/logo";
import {
  AnimatedSearchClose,
  AnimatedChevron,
  AnimatedPanelToggle,
  AnimatedComingSoonText,
  AnimatedArrowUpRight,
} from "@/components/ui/animated";
import { useAuth } from "@/hooks/use-auth";
import { DictationButton, useDictation } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LogoutModal } from "@/components/modals/log-out-modal";
import { useBodyScrollLock, useMenuScroll } from "@/components/ui/bottom-sheet";
import { cn } from "@/lib/utils";
import { openSettings } from "@/lib/settings-hash";
import {
  posts,
  coverUrl,
  displayDate,
} from "@/app/(footer)/company/blogs/posts";
import { ta } from "zod/v4/locales";

type MegaMenuCategory =
  | "research"
  | "products"
  | "business"
  | "developers"
  | "company"
  | "account"
  | "login"
  | null;

interface SiteSearchItem {
  id: string;
  category: string;
  title: string;
  description: string;
  url: string;
  date?: string;
  image?: string;
  keywords: string[];
}

const SUGGESTED_SEARCHES = [
  "Research",
  "Safety",
  "CloseAI chat",
  "API Platform",
];

const SITE_SEARCH_INDEX: SiteSearchItem[] = [
  {
    id: "res-63",
    category: "Research",
    title: "GPT-6.3 Astra: The Next Generation of AI",
    description:
      "Introducing GPT-6.3 Astra, the latest advancement in AI technology with enhanced reasoning capabilities and real-time multimodal processing.",
    url: "/research/overview",
    date: "Dec 11, 2026",
    image: "/assets/images/gpt-6.3.png",
    keywords: [
      "6.3",
      "GPT-6.3",
      "astra",
      "reasoning",
      "multimodal",
      "inference",
    ],
  },
  {
    id: "res-62",
    category: "Research",
    title: "GPT-6.2 Astra: The Next Generation of AI",
    description:
      "We introduce GPT-6.2 Astra, a state-of-the-art model delivering 3x faster chain-of-thought verification with 94.2% accuracy on competitive Olympiad mathematics and complex algorithmic engineering benchmarks.",
    url: "/research/overview",
    date: "Oct 2026",
    image: "/assets/images/gpt-6.2.png",
    keywords: [
      "6.2",
      "GPT-6.2",
      "astra",
      "reasoning",
      "multimodal",
      "inference",
      "closeai",
      "chat",
    ],
  },
  {
    id: "res-62-sol",
    category: "Research",
    title: "GPT-6.2 Sol: The Next Generation of AI",
    description:
      "Enhanced reasoning capabilities and real-time multimodal processing with GPT-6.2 Sol, the latest advancement in AI technology.",
    url: "/research/overview",
    date: "Oct 2026",
    image: "/assets/images/sol-and-luna.png",
    keywords: ["6.2", "GPT-6.2", "sol", "reasoning", "multimodal", "inference"],
  },
  {
    id: "res-61",
    category: "Research",
    title: "GPT-6.1 Terra: The Next Paradigm in Multistep Deductive Inference",
    description:
      "Delivering 3x faster chain-of-thought verification with 94.2% accuracy on competitive Olympiad mathematics and complex algorithmic engineering benchmarks.",
    url: "/research/overview",
    date: "Sep 2026",
    image: "/assets/images/gpt-6.1.png",
    keywords: [
      "6.1",
      "GPT-6.1",
      "terra",
      "reasoning",
      "multimodal",
      "inference",
    ],
  },
  {
    id: "res-6",
    category: "Research",
    title: "GPT-6 Astra: The Next Paradigm in Multistep Deductive Inference",
    description:
      "Introducing the next generation of AI with enhanced reasoning capabilities and real-time multimodal processing.",
    url: "/research/overview",
    date: "Oct 2026",
    image: "/assets/images/gpt-6.png",
    keywords: ["6", "GPT-6", "astra", "reasoning", "multimodal", "inference"],
  },
  {
    id: "res-lifeval",
    category: "Research",
    title: "Measuring AI progress on the tasks that matter in everyday life",
    description:
      "Evaluating frontier models on real-world workflows, long-horizon problem solving, and practical human collaboration.",
    url: "/research/overview",
    date: "Nov 2, 2026",
    image: "/assets/images/lifeval.png",
    keywords: ["evaluation", "benchmarks", "progress", "everyday", "research"],
  },
  {
    id: "res-safety",
    category: "Security",
    title: "Safety Framework & Red Teaming",
    description:
      "Systematic evaluations, automated red teaming, and alignment protocols ensuring AI systems are safe, reliable, and beneficial.",
    url: "/research/safety",
    date: "Jul 2026",
    image: "/assets/images/system-card.png",
    keywords: [
      "safety",
      "security",
      "red teaming",
      "alignment",
      "evaluations",
      "policy",
      "privacy",
    ],
  },
  {
    id: "res-economic",
    category: "Research",
    title: "Economic Research",
    description:
      "Economic research on the impact of AI on labor markets, productivity, and global financial systems, including fellowship programs for researchers.",
    url: "/research/overview",
    keywords: ["economic", "fellowship", "careers", "researchers"],
  },
  {
    id: "prod-closeai-chat",
    category: "Products",
    title: "CloseAI chat",
    description:
      "Interactive AI assistant for conversation, coding, analysis, content creation, and creative problem solving.",
    url: "/c",
    keywords: ["closeai", "chat", "conversation", "assistant"],
  },
  {
    id: "prod-codex",
    category: "Products",
    title: "Codex",
    description:
      "Collaborative interactive workspace and advanced code editor powered by CloseAI for pair programming and document editing.",
    url: "/product/features",
    image: "/assets/images/intelligent-ui.png",
    keywords: [
      "codex",
      "canvas",
      "features",
      "editor",
      "code",
      "workspace",
      "chat",
      "api",
    ],
  },
  {
    id: "prod-dots",
    category: "Products",
    title: "Dots",
    description:
      "A visual tool for creating and editing diagrams, flowcharts, and other graphical content.",
    url: "/product/features",
    image: "/assets/images/dots.png",
    keywords: [
      "dots",
      "diagrams",
      "flowcharts",
      "visual",
      "editing",
      "closeai",
      "chat",
    ],
  },
  {
    id: "prod-images",
    category: "Product",
    title: "Introducing Images 2.6",
    description:
      "High-fidelity visual generation, coherent typography rendering, and natural iterative image editing built into CloseAI chat.",
    url: "/product/features",
    date: "Nov 4, 2026",
    image: "/assets/images/images-2.6.png",
    keywords: ["images", "vision", "generation", "closeai", "chat", "product"],
  },
  {
    id: "prod-pricing",
    category: "Products",
    title: "Subscription Plans",
    description:
      "Flexible plans for individuals, teams, and enterprises including Free, Plus, and Pro tiers.",
    url: "/product/plans",
    keywords: [
      "pricing",
      "free",
      "plus",
      "pro",
      "plans",
      "subscription",
      "cost",
      "billing",
      "upgrade",
      "closeai",
      "chat",
    ],
  },
  {
    id: "prod-features",
    category: "Products",
    title: "Product Features & Capabilities",
    description:
      "Explore vision processing, real-time voice, code execution, web browsing, and custom instructions.",
    url: "/product/features",
    keywords: [
      "features",
      "capabilities",
      "vision",
      "voice",
      "browsing",
      "tools",
      "closeai",
      "chat",
    ],
  },
  {
    id: "biz-enterprise",
    category: "Business",
    title: "Enterprise Solutions & Deployment",
    description:
      "Enterprise-grade AI with SOC 2 compliance, SAML SSO, dedicated infrastructure, and zero data retention guarantees.",
    url: "/business/enterprise",
    keywords: [
      "enterprise",
      "business",
      "solutions",
      "sso",
      "security",
      "safety",
      "teams",
      "compliance",
      "soc2",
      "api",
    ],
  },
  {
    id: "biz-stories",
    category: "Partner",
    title: "Customer Stories & Case Studies",
    description:
      "See how leading global organizations transform workflows, engineering productivity, and customer support with CloseAI.",
    url: "/business/enterprise",
    image: "/assets/images/racing-x-closeai.png",
    keywords: [
      "customer stories",
      "case studies",
      "stories",
      "partners",
      "enterprise",
    ],
  },
  {
    id: "dev-api",
    category: "Developers",
    title: "API Platform & Documentation",
    description:
      "Build next-generation applications with CloseAI APIs for text completion, chat, embeddings, and vision.",
    url: "/product/api-docs",
    keywords: [
      "api",
      "docs",
      "documentation",
      "developers",
      "sdk",
      "endpoints",
      "integration",
      "rest",
    ],
  },
  {
    id: "dev-apps",
    category: "Page",
    title: "Download App",
    description:
      "Get native Apps for macOS, Windows, iOS, and Android for instant offline access.",
    url: "/product/docs",
    date: "Jun 2026",
    keywords: [
      "download",
      "app",
      "mobile",
      "ios",
      "android",
      "closeai",
      "chat",
    ],
  },
  {
    id: "comp-about",
    category: "Company",
    title: "About CloseAI",
    description:
      "Our mission is to build safe, beneficial artificial general intelligence that elevates human potential.",
    url: "/company/about",
    keywords: [
      "about",
      "company",
      "mission",
      "values",
      "team",
      "story",
      "safety",
    ],
  },
  {
    id: "comp-brand",
    category: "Company",
    title: "Brand Kit & Identity",
    description:
      "Official CloseAI brand kit with high-resolution logos, favicons, and vector downloads.",
    url: "/company/brand",
    keywords: [
      "brand",
      "logos",
      "assets",
      "identities",
      "download",
      "svgs",
      "pngs",
    ],
  },
  {
    id: "comp-careers",
    category: "Company",
    title: "Careers & Open Positions",
    description:
      "Join our team of researchers, engineers, and designers building the future of artificial intelligence.",
    url: "/company/careers",
    keywords: [
      "careers",
      "jobs",
      "hiring",
      "positions",
      "join",
      "team",
      "research",
    ],
  },
  {
    id: "comp-contact",
    category: "Company",
    title: "Contact Us & Bug Report",
    description:
      "Get in touch with sales, press, or submit technical bug reports and feature feedback.",
    url: "/company/contact",
    keywords: ["contact", "support", "bug", "report", "sales", "press"],
  },
  {
    id: "foundation",
    category: "Foundation",
    title: "Foundation & Safety Initiatives",
    description:
      "Non-profit research initiatives promoting responsible AI deployment and global educational access.",
    url: "/foundation",
    keywords: [
      "foundation",
      "non-profit",
      "safety",
      "initiatives",
      "grant",
      "education",
    ],
  },
  {
    id: "supp-help",
    category: "Support",
    title: "Help Center & Support Guides",
    description:
      "Find guides, troubleshooting steps, account management FAQs, and standard operational answers.",
    url: "/support/help-center",
    keywords: [
      "help",
      "support",
      "faqs",
      "help center",
      "articles",
      "guides",
      "troubleshooting",
    ],
  },
  {
    id: "supp-privacy",
    category: "Page",
    title: "Privacy Policy",
    description:
      "Learn how we handle user data, privacy protections, security practices, and data retention policies.",
    url: "/policy/privacy",
    date: "Dec 18, 2026",
    keywords: [
      "privacy",
      "policy",
      "data",
      "gdpr",
      "legal",
      "retention",
      "safety",
    ],
  },
  {
    id: "supp-terms",
    category: "Page",
    title: "Terms of Use",
    description:
      "Terms and conditions governing the use of CloseAI services, websites, APIs, and subscriptions.",
    url: "/policy/terms",
    date: "Dec 18, 2026",
    keywords: ["terms", "service", "legal", "agreement", "conditions", "api"],
  },
  {
    id: "supp-cookies",
    category: "Page",
    title: "Cookie Policy",
    description:
      "Learn what cookies CloseAI uses, why we use them, and how to manage your cookie preferences.",
    url: "/policy/cookies",
    date: "Dec 18, 2026",
    keywords: ["cookie", "cookies", "policy", "consent", "tracking", "privacy"],
  },
];

const BLOG_SEARCH_ITEMS: SiteSearchItem[] = posts.map((post) => ({
  id: `blog-${post.slug}`,
  category: post.category,
  title: post.title,
  description: post.intro,
  url: `/company/blogs/${post.slug}`,
  date: displayDate(post.date),
  image: coverUrl(post.title),
  keywords: [post.category.toLowerCase(), "blog", "article", "closeai"],
}));

const ALL_SEARCH_ITEMS: SiteSearchItem[] = [
  ...SITE_SEARCH_INDEX,
  ...BLOG_SEARCH_ITEMS,
];

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

// Mirror the cookie banner's Vaul slide from the top, below the fixed toolbar.
const drawerTransition = { duration: 0.5, ease: EASE_DRAWER };
function HeaderDrawerBody({
  panelKey,
  bodyClassName,
  showDivider,
  scrolled,
  isSearch,
  onMouseEnter,
  children,
}: {
  panelKey: string;
  bodyClassName?: string;
  showDivider: boolean;
  scrolled: boolean;
  isSearch: boolean;
  onMouseEnter?: () => void;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [isFullHeight, setIsFullHeight] = useState(false);
  const heightRef = useRef<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || !isPresent) return;
    const searchPanel = isSearch ? el.querySelector('[role="dialog"]') : null;

    const update = () => {
      if (!isPresent) return;
      const nextHeight = el.getBoundingClientRect().height;
      // Safari's visible viewport can differ from innerHeight. Use the panel's 100dvh cap.
      if (searchPanel) {
        const maxHeight = parseFloat(getComputedStyle(searchPanel).maxHeight);
        setIsFullHeight(searchPanel.getBoundingClientRect().height >= maxHeight - 1);
      } else {
        setIsFullHeight(false);
      }
      if (heightRef.current === nextHeight) return;
      heightRef.current = nextHeight;
      setHeight(nextHeight);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [panelKey, isPresent, isSearch]);

  const transition = reduceMotion ? { duration: 0 } : drawerTransition;
  const isLogin = panelKey === "login";
  const animatedHeight = useMotionValue(0);
  // The last 8px of the compact menu are padding. Hide its ring before
  // the easing curve leaves a hairline on screen after the text is gone.
  const frameOpacity = useTransform(animatedHeight, [8, 24], [0, 1]);

  return (
    <motion.div
      data-search-full={isSearch && isFullHeight ? "" : undefined}
      initial={{ height: 0 }}
      animate={{ height: height ?? 0 }}
      exit={{ height: 0 }}
      style={isLogin ? { height: animatedHeight, opacity: frameOpacity } : undefined}
      transition={transition}
      onMouseEnter={onMouseEnter}
      className={cn("relative shrink-0 overflow-hidden pointer-events-auto", bodyClassName)}
    >
      {/* Keep inner content sliding like a drawer on open/close without moving
          the bottom divider inside a subpixel GPU translateY layer, and keep
          texts stationary (y: 0) when switching between open panels. */}
      <motion.div
        initial={{ y: "-100%" }}
        animate={{ y: "0%" }}
        exit={{ y: "-100%" }}
        transition={transition}
      >
        <div ref={contentRef} className={cn("w-full overflow-x-clip", isLogin && "pt-[2px]")}>
          {children}
        </div>
      </motion.div>

      {showDivider && !isFullHeight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30"
        >
          <div className="max-w-[1500px] mx-auto px-6 sm:px-8">
            <div
              className={cn(
                "border-b",
                scrolled ? "border-border/80" : isSearch ? "border-border/80 xl:border-transparent" : "border-transparent"
              )}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function HeaderDrawer({
  open,
  panelKey,
  className,
  bodyClassName,
  showDivider,
  scrolled,
  isSearch,
  onMouseEnter,
  onExitComplete,
  children,
}: {
  open: boolean;
  panelKey: string;
  className?: string;
  bodyClassName?: string;
  showDivider: boolean;
  scrolled: boolean;
  isSearch: boolean;
  onMouseEnter?: () => void;
  onExitComplete?: () => void;
  children: React.ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useIsomorphicLayoutEffect(() => {
    if (container.current) container.current.inert = !open;
  }, [open]);

  return (
    <div
      ref={container}
      className={className ?? "relative z-50"}
    >
      <AnimatePresence onExitComplete={onExitComplete}>
        {open && (
          <HeaderDrawerBody
            key="header-drawer"
            panelKey={panelKey}
            bodyClassName={bodyClassName}
            showDivider={showDivider}
            scrolled={scrolled}
            isSearch={isSearch}
            onMouseEnter={onMouseEnter}
          >
            {children}
          </HeaderDrawerBody>
        )}
        {/* Dim only the exposed page so the panel can blur the content behind it. */}
        {open && panelKey !== "login" && (
          <motion.div
            key="menu-dimmer"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-full h-[calc(100dvh-var(--panel-top)-100%)] bg-background/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : drawerTransition}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Preserve line breaks and clamping so the list stays in place when revealed.
function SearchTextSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <span className="box-decoration-clone rounded bg-foreground/10">
      <span className="invisible">{children}</span>
    </span>
  );
}

function SearchActionsSkeleton() {
  return (
    <div className="flex flex-wrap gap-3">
      <Skeleton className="h-10 w-24 rounded-full bg-foreground/10 animate-none" />
      <Skeleton className="h-10 w-32 rounded-full bg-foreground/10 animate-none" />
    </div>
  );
}

function SearchResultSkeleton({ item }: { item: SiteSearchItem }) {
  return (
    <div className="flex items-start justify-between gap-5 sm:gap-8">
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
          <span className="font-medium">
            <SearchTextSkeleton>{item.category}</SearchTextSkeleton>
          </span>
          {item.date && <SearchTextSkeleton>{item.date}</SearchTextSkeleton>}
        </div>
        <div className="text-base sm:text-xl font-medium leading-snug break-words">
          <SearchTextSkeleton>{item.title}</SearchTextSkeleton>
        </div>
        <div className="text-sm leading-relaxed line-clamp-2 text-transparent">
          <SearchTextSkeleton>{item.description}</SearchTextSkeleton>
        </div>
      </div>
      {item.image && (
        <Skeleton className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-foreground/10 animate-none" />
      )}
    </div>
  );
}

function SearchMegaMenuPanel({
  rows,
  searchQuery,
  setSearchQuery,
  submittedQuery,
  isLoading,
  searchResults,
  onRunSearch,
  onCloseSearch,
  user,
  searchInputRef,
}: {
  rows: number;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  submittedQuery: string;
  isLoading: boolean;
  searchResults: SiteSearchItem[];
  onRunSearch: (rawQuery: string) => void;
  onCloseSearch: () => void;
  user: ReturnType<typeof useAuth>["user"];
  searchInputRef: React.RefObject<HTMLTextAreaElement>;
}) {
  const shouldReduceMotion = useReducedMotion();
  const { isListening, dictationEnabled, toggleDictation, stopDictation } =
    useDictation({
      value: searchQuery,
      onChange: (next) => setSearchQuery(next),
    });
  const hasSubmittedSearch = submittedQuery.trim().length > 0;
  const isCompactSearch = hasSubmittedSearch && !searchQuery && !isListening;
  const EmptyStateText = isLoading ? SearchTextSkeleton : React.Fragment;
  const [showSearchScrollTop, setShowSearchScrollTop] = useState(false);
  const { scrollRef, contentRef, isOverflowing, canScrollUp, canScrollDown } = useMenuScroll();
  const [nativeScrollbarWidth, setNativeScrollbarWidth] = useState(0);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === "undefined") return;
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll;visibility:hidden;";
    document.body.appendChild(probe);
    const width = Math.max(0, probe.offsetWidth - probe.clientWidth);
    document.body.removeChild(probe);
    setNativeScrollbarWidth(width);
  }, []);

  const triggerSearch = (rawQuery: string) => {
    if (!rawQuery.trim()) return;
    stopDictation();
    setShowSearchScrollTop(false);
    scrollRef.current?.scrollTo({ top: 0, left: 0 });
    onRunSearch(rawQuery);
  };

  useEffect(() => {
    setShowSearchScrollTop(false);
    scrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [submittedQuery, scrollRef]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search CloseAI"
      className="relative flex flex-col w-full overflow-hidden min-h-[calc(75dvh-var(--panel-top))] max-h-[calc(100dvh-var(--panel-top))]"
    >
      <div
        ref={scrollRef}
        onScroll={(e) => {
          setShowSearchScrollTop(e.currentTarget.scrollTop > 120);
        }}
        className={cn(
          "w-full flex-auto min-h-0 scroll-py-6 select-none overflow-x-hidden",
          isOverflowing
            ? "overflow-y-auto overscroll-y-contain touch-pan-y"
            : "overflow-hidden touch-none overscroll-none",
          isOverflowing && "scroll-fade-y",
          canScrollUp && "scroll-fade-top",
          canScrollDown && "scroll-fade-bottom"
        )}
        style={{
          paddingRight:
            !isOverflowing && nativeScrollbarWidth > 0
              ? `${nativeScrollbarWidth}px`
              : undefined,
        }}
      >
        <div
          ref={contentRef}
          className="relative w-full min-w-0 overflow-x-clip max-w-[1500px] mx-auto px-6 sm:px-8 max-xl:pb-[env(safe-area-inset-bottom)] flex flex-col"
        >
          <div
            className={cn(
              "w-full flex flex-col items-center transition-[padding] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
              hasSubmittedSearch
                ? "pt-5 sm:pt-6 pb-8 sm:pb-10"
                : "pt-10 sm:pt-16"
            )}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerSearch(searchQuery);
              }}
              className={cn(
                "group relative w-full transition-[max-width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
                isCompactSearch
                  ? "max-w-[230px] sm:max-w-[250px] focus-within:max-w-[460px]"
                  : "max-w-[460px]"
              )}
            >
              <button
                type="button"
                disabled={!searchQuery}
                aria-hidden={!searchQuery}
                aria-label="Clear search"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  stopDictation();
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                className={cn(
                  "absolute left-4 top-1/2 flex -translate-y-1/2 items-center text-foreground hover:opacity-90 disabled:pointer-events-none disabled:text-muted-foreground group-focus-within:disabled:text-foreground",
                  isCompactSearch &&
                    !searchQuery &&
                    "invisible group-focus-within:visible"
                )}
              >
                <AnimatedSearchClose isOpen={Boolean(searchQuery)} size={20} />
              </button>
              {/* Let short queries center inside the space reserved for all rows. */}
              <label
                style={{ height: `${rows}lh` }}
                className={cn(
                  "flex items-center box-content py-2 rounded-full bg-white border border-border/80 cursor-text",
                  "text-base leading-relaxed min-[1281px]:leading-[calc(17px*1.625)]",
                  user ? "dark:bg-[#101010] dark:border-border/80" : "dark:bg-[#303030] dark:border-white/10"
                )}
              >
                <textarea
                  ref={searchInputRef}
                  rows={rows}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search CloseAI"
                  aria-label="Search CloseAI"
                  className={cn(
                    "block w-full min-w-0 max-h-full [field-sizing:content] placeholder-shown:h-[1lh] bg-transparent resize-none scrollbar-none outline-none text-foreground placeholder:text-muted-foreground cursor-text select-text",
                    isCompactSearch
                      ? "px-4 text-center focus:pl-10 focus:text-left"
                      : "pl-10",
                    isCompactSearch
                      ? dictationEnabled
                        ? "focus:pr-[6.5rem]"
                        : "focus:pr-14"
                      : dictationEnabled
                      ? "pr-[6.5rem]"
                      : "pr-14"
                  )}
                />
              </label>
              <div
                className={cn(
                  "absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 z-10",
                  isCompactSearch &&
                    !searchQuery &&
                    "invisible group-focus-within:visible"
                )}
              >
                {dictationEnabled && (
                  <DictationButton
                    isListening={isListening}
                    onToggle={toggleDictation}
                    size="lg"
                    tone={user ? "default" : "guest"}
                    preserveFocus
                  />
                )}
                <button
                  type="submit"
                  disabled={!searchQuery.trim()}
                  onMouseDown={(e) => e.preventDefault()}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-none shrink-0 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                    user
                      ? "dark:focus-visible:ring-offset-[#101010]"
                      : "dark:focus-visible:ring-offset-[#303030]",
                    searchQuery.trim().length > 0
                      ? "bg-foreground text-background cursor-pointer hover:opacity-90 active:opacity-60"
                      : user
                      ? "bg-neutral-300 dark:bg-[#202020] border border-border/80 dark:border-none text-foreground cursor-not-allowed opacity-60"
                      : "bg-neutral-300 dark:bg-[#404040] border border-border/80 dark:border-none text-foreground cursor-not-allowed opacity-60"
                  )}
                  aria-label="Submit search"
                >
                  <ArrowUp className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </form>
          </div>

          {!hasSubmittedSearch ? (
            <div className="w-full flex flex-col items-center pb-10">
              <div className="w-full max-w-[460px] mt-10 sm:mt-12 px-4">
                <p className="text-xs sm:text-[13px] font-normal text-muted-foreground mb-3.5 sm:mb-4">
                  Suggested searches
                </p>
                <div className="flex flex-col items-start gap-2.5 sm:gap-3">
                  {SUGGESTED_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => triggerSearch(term)}
                      className="text-base sm:text-xl font-medium text-foreground hover:text-muted-foreground transition-colors text-left cursor-pointer py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0" aria-busy={isLoading}>
              <div
                aria-hidden={isLoading || undefined}
                className={cn(
                  "grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-8 items-start min-w-0",
                  isLoading && "motion-safe:animate-pulse"
                )}
              >
                <div
                  className="hidden lg:block lg:col-span-1"
                  aria-hidden="true"
                />

                {/* Main Column: Results list OR No-Results explanation */}
                <div className="lg:col-span-7 min-w-0 last:pb-16 lg:pb-16">
                  {isLoading ? (
                    <div className="flex items-center h-5 sm:h-6 mb-7 sm:mb-9">
                      <Skeleton className="w-40 h-3.5 rounded bg-foreground/10 animate-none" />
                    </div>
                  ) : (
                    <p
                      role="status"
                      className="text-sm sm:text-base text-muted-foreground mb-7 sm:mb-9 break-words"
                    >
                      Results for{" "}
                      <span className="text-foreground font-normal">
                        &quot;{submittedQuery}&quot;
                      </span>
                    </p>
                  )}

                  {searchResults.length > 0 ? (
                    <div className="flex flex-col space-y-7 sm:space-y-9">
                      {searchResults.map((item) => {
                        if (isLoading) {
                          return <SearchResultSkeleton key={item.id} item={item} />;
                        }

                        const targetUrl =
                          item.id === "prod-chat" || item.url === "/c"
                            ? user
                              ? "/c"
                              : "/gc"
                            : item.url;

                        return (
                          <Link
                            key={item.id}
                            href={targetUrl}
                            onClick={onCloseSearch}
                            className="group flex items-start justify-between gap-5 sm:gap-8 rounded-xl outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-4 ring-offset-background"
                          >
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center gap-2.5 text-xs sm:text-[13px]">
                                <span className="font-medium text-foreground">
                                  {item.category}
                                </span>
                                {item.date && (
                                  <span className="text-muted-foreground">
                                    {item.date}
                                  </span>
                                )}
                              </div>

                              <h3 className="text-base sm:text-xl font-medium text-foreground group-hover:text-muted-foreground transition-colors leading-snug break-words">
                                {item.title}
                              </h3>

                              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            </div>

                            {item.image && (
                              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-secondary border border-border/80 dark:border-white/10 shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="w-full h-full object-cover transition-transform duration-300"
                                />
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <div className="max-w-xl space-y-4 text-sm sm:text-base leading-relaxed text-foreground">
                        <p>
                          <EmptyStateText>
                            It looks like your question goes beyond what we can
                            assist with here. Advanced search is designed to help
                            you find information on CloseAI, such as our products,
                            research, and updates.
                          </EmptyStateText>
                        </p>
                        <p>
                          <EmptyStateText>
                            At this time, it may not cover all topics, including
                            some CloseAI-related ones we don&apos;t yet fully
                            support. You can try asking a different question
                            related to CloseAI-specific content, or use CloseAI
                            for unique topics or creative prompts.
                          </EmptyStateText>
                        </p>
                      </div>

                      <div className="pt-6">
                        {isLoading ? (
                          <SearchActionsSkeleton />
                        ) : (
                          <SearchQuickActions
                            chatHref={user ? "/c" : "/gc"}
                            onNavigate={onCloseSearch}
                            user={user}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Keep the sidebar slot aligned with the list on wide screens. */}
                {searchResults.length > 0 && (
                  <>
                    <div
                      className="hidden lg:block lg:col-span-1"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 lg:col-span-3 lg:sticky lg:top-8 pb-12 lg:pb-16">
                      {isLoading ? (
                        <div className="space-y-4">
                          <div className="max-w-[240px] py-1 space-y-2.5">
                            <Skeleton className="h-3.5 rounded bg-foreground/10 animate-none" />
                            <Skeleton className="w-2/3 h-3.5 rounded bg-foreground/10 animate-none" />
                          </div>
                          <SearchActionsSkeleton />
                        </div>
                      ) : (
                        <aside className="space-y-4">
                          <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px]">
                            Use CloseAI for unique topics or creative prompts.
                          </p>
                          <SearchQuickActions
                            chatHref={user ? "/c" : "/gc"}
                            onNavigate={onCloseSearch}
                            user={user}
                          />
                        </aside>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scroll-to-top button */}
      {hasSubmittedSearch &&
        !isLoading &&
        searchResults.length > 0 &&
        showSearchScrollTop && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-30 select-none">
            <div className="mx-auto flex max-w-[1500px] justify-end px-6 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  scrollRef.current?.scrollTo({
                    top: 0,
                    behavior: shouldReduceMotion ? "auto" : "smooth",
                  });
                }}
                aria-label="Scroll to top"
                className="pointer-events-auto w-10 h-10 rounded-full border border-border/80 dark:[[data-marketing-guest=true]_&]:border-white/10 bg-card hover:bg-secondary dark:hover:bg-[#202020] dark:[[data-marketing-guest=true]_&]:hover:bg-[#404040] text-muted-foreground hover:text-foreground flex items-center justify-center transition-none shrink-0 cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
    </div>
  );
}

const mobileSlideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-30%",
    opacity: dir > 0 ? 1 : 0,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? "-30%" : "100%",
    opacity: dir > 0 ? 0 : 1,
  }),
};

function MobileNavSlide({
  direction,
  children,
}: {
  direction: 1 | -1;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const { scrollRef, contentRef, isOverflowing } = useMenuScroll();

  return (
    <motion.div
      ref={scrollRef}
      custom={direction}
      variants={mobileSlideVariants}
      initial={reduceMotion ? false : "enter"}
      animate="center"
      exit={reduceMotion ? { opacity: 0 } : "exit"}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.4, ease: EASE_DRAWER }
      }
      className={cn(
        "w-full h-full flex flex-col scrollbar-none overscroll-none",
        isOverflowing ? "overflow-x-hidden overflow-y-auto touch-pan-y" : "overflow-clip touch-none",
        isPresent ? "relative z-10" : "absolute inset-0 z-0 pointer-events-none"
      )}
    >
      <div
        ref={contentRef}
        className="w-full max-w-[1500px] mx-auto px-6 sm:px-8 pb-[env(safe-area-inset-bottom)] grow shrink-0 flex flex-col"
      >
        {children}
      </div>
    </motion.div>
  );
}

function SearchQuickActions({
  chatHref,
  onNavigate,
  user,
  className,
}: {
  chatHref: string;
  onNavigate: () => void;
  user: ReturnType<typeof useAuth>["user"];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Link
        href="/company/contact"
        onClick={onNavigate}
        className="flex h-10 px-4 items-center justify-center rounded-full border border-border/80 dark:[[data-marketing-guest=true]_&]:border-white/10 bg-card text-base font-normal text-card-foreground transition-colors hover:bg-secondary dark:hover:bg-[#202020] dark:[[data-marketing-guest=true]_&]:hover:bg-[#404040] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
      >
        Contact Us
      </Link>

      <Link
        href={chatHref}
        onClick={onNavigate}
        className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer inline-flex items-center gap-0.5 justify-center text-center leading-none select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
      >
        <span>Ask CloseAI</span>
      </Link>
    </div>
  );
}

export function MarketingHeader() {
  const { user, loading, signOut, openLoginModal } = useAuth();
  const router = useRouter();
  const isHomePage = usePathname() === "/";
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MegaMenuCategory>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [search, setSearch] = React.useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSubmission, setSearchSubmission] = useState<{
    query: string;
    loading: boolean;
  } | null>(null);
  const submittedQuery = searchSubmission?.query ?? "";
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSubMenu, setMobileSubMenu] = useState<MegaMenuCategory>(null);
  const [mobileDirection, setMobileDirection] = useState<1 | -1>(1);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [tryMenuOpen, setTryMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [focusedChevron, setFocusedChevron] = useState<MegaMenuCategory>(null);
  const searchInputRef = useRef<HTMLTextAreaElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const accountTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const tryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const foundationRef = useRef<HTMLButtonElement>(null);
  const [foundationOffset, setFoundationOffset] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const updateFoundationOffset = () => {
    if (logoRef.current && foundationRef.current) {
      const logoRect = logoRef.current.getBoundingClientRect();
      const foundationRect = foundationRef.current.getBoundingClientRect();
      const offset = foundationRect.left - logoRect.left;
      if (offset > 0) {
        setFoundationOffset(offset);
      }
    }
  };

  useEffect(() => {
    updateFoundationOffset();
    window.addEventListener("resize", updateFoundationOffset);
    return () => window.removeEventListener("resize", updateFoundationOffset);
  }, []);

  useEffect(() => {
    if (!isSearchOpen && (activeMenu || focusedChevron)) {
      updateFoundationOffset();
    }
  }, [activeMenu, focusedChevron, isSearchOpen]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const drawerOpen =
    isSearchOpen ||
    mobileNavOpen ||
    (activeMenu !== null && activeMenu !== "login");
  const [mountedDrawer, setMountedDrawer] = useState<"search" | "menu" | null>(null);
  const isLocked = drawerOpen || mountedDrawer !== null;
  const searchBackdrop = drawerOpen ? isSearchOpen : mountedDrawer === "search";

  // Preserve scrollbar compensation until the last frame of the slide out.
  useIsomorphicLayoutEffect(() => {
    if (drawerOpen) setMountedDrawer(isSearchOpen ? "search" : "menu");
  }, [drawerOpen, isSearchOpen]);

  // Local matches are synchronous. Show their skeleton during the input transition.
  useEffect(() => {
    if (!searchSubmission?.loading) return;
    const timer = window.setTimeout(() => {
      setSearchSubmission((current) =>
        current === searchSubmission ? { ...searchSubmission, loading: false } : current
      );
    }, 500);
    return () => window.clearTimeout(timer);
  }, [searchSubmission]);

  const searchResults = React.useMemo(() => {
    const q = submittedQuery.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];

    const scored: { item: SiteSearchItem; score: number }[] = [];

    for (const item of ALL_SEARCH_ITEMS) {
      const titleLower = item.title.toLowerCase();
      const descLower = item.description.toLowerCase();
      const catLower = item.category.toLowerCase();
      const keywordsLower = item.keywords.map((k) => k.toLowerCase());
      const combined = `${titleLower} ${catLower} ${descLower} ${keywordsLower.join(
        " "
      )}`;

      const matchesAllTokens = tokens.every((token) =>
        combined.includes(token)
      );
      if (!matchesAllTokens) continue;

      let score = 0;
      if (titleLower === q) score += 100;
      else if (titleLower.includes(q)) score += 50;
      if (catLower === q || catLower.includes(q)) score += 30;
      if (keywordsLower.some((k) => k === q || k.includes(q))) score += 20;
      for (const token of tokens) {
        if (titleLower.includes(token)) score += 10;
        if (keywordsLower.some((k) => k.includes(token))) score += 5;
        if (descLower.includes(token)) score += 2;
      }

      scored.push({ item, score });
    }

    return scored.sort((a, b) => b.score - a.score).map((entry) => entry.item);
  }, [submittedQuery]);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchSubmission(null);
  };

  const runSearch = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    setSearchSubmission({ query: trimmed, loading: true });
    setSearchQuery("");
    searchInputRef.current?.blur();
  };

  const navigateMobileSubMenu = (next: MegaMenuCategory) => {
    setMobileDirection(next === null ? -1 : 1);
    setMobileSubMenu(next);
  };

  const currentActiveNav =
    hoveredNav ||
    (activeMenu !== "login" ? activeMenu : null) ||
    (focusedChevron !== "login" ? focusedChevron : null);

  const handleAccountEnter = () => {
    if (accountTimeoutRef.current) clearTimeout(accountTimeoutRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(null);
    setHoveredNav(null);
    setAccountMenuOpen(true);
  };

  const handleAccountLeave = () => {
    if (accountTimeoutRef.current) clearTimeout(accountTimeoutRef.current);
    accountTimeoutRef.current = setTimeout(() => {
      setAccountMenuOpen(false);
    }, 200);
  };

  const handleTryEnter = () => {
    if (tryTimeoutRef.current) clearTimeout(tryTimeoutRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(null);
    setHoveredNav(null);
    setTryMenuOpen(true);
  };

  const handleTryLeave = () => {
    if (tryTimeoutRef.current) clearTimeout(tryTimeoutRef.current);
    tryTimeoutRef.current = setTimeout(() => {
      setTryMenuOpen(false);
    }, 200);
  };

  useEffect(() => setMounted(true), []);
  useBodyScrollLock(isLocked);

  // Handle escape key to close menu/search/logout modal/login dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setHoveredNav(null);
        setFocusedChevron(null);
        closeSearch();
        setMobileNavOpen(false);
        setLogoutModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close the menu from the previous layout when crossing the desktop breakpoint.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setMobileNavOpen(false);
      }
      if (window.innerWidth < 1280) {
        setActiveMenu(null);
        setHoveredNav(null);
        setFocusedChevron(null);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseEnter = (category: MegaMenuCategory) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (!isSearchOpen) {
      setActiveMenu(category);
    }
  };

  const closeLoginMenu = () => {
    setActiveMenu((menu) => (menu === "login" ? null : menu));
  };

  const handleLogin = () => {
    setActiveMenu(null);
    openLoginModal();
  };

  const handleMouseLeave = () => {
    setHoveredNav(null);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (activeMenu === "login") return;
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  const toggleMenu = (category: NonNullable<MegaMenuCategory>) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsSearchOpen(false);
    setActiveMenu((current) => (current === category ? null : category));
  };

  const renderMenuChevron = (
    category: NonNullable<MegaMenuCategory>,
    label: string
  ) => {
    const open = activeMenu === category;
    return (
      <button
        type="button"
        aria-label={`${open ? "Close" : "Open"} ${label} menu`}
        aria-expanded={open}
        onClick={() => toggleMenu(category)}
        onFocus={() => setFocusedChevron(category)}
        onBlur={() => setFocusedChevron((prev) => (prev === category ? null : prev))}
        className={cn(
          "absolute left-full top-1/2 z-10 ml-0.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-foreground cursor-pointer outline-none pointer-events-none focus:opacity-100 focus:pointer-events-auto focus:ring-1 focus:ring-foreground",
          category !== "login" && "opacity-0"
        )}
      >
        <AnimatedChevron open={open} size={14} />
      </button>
    );
  };

  const activePanelKey = isSearchOpen
    ? "search"
    : mobileNavOpen
    ? "mobile"
    : activeMenu
    ? `menu:${activeMenu}`
    : "none";

  return (
    <>
      {/* On mobile, cover the document behind Safari’s floating toolbar too. */}
      <motion.div
        initial={false}
        animate={{ opacity: drawerOpen ? 1 : 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : drawerTransition}
        className={cn(
          "absolute inset-0 z-40 overflow-clip xl:fixed xl:top-16",
          !isLocked && "hidden",
          drawerOpen ? "overscroll-none touch-none" : "pointer-events-none"
        )}
        style={{ right: "var(--scrollbar-compensation, 0px)" }}
        onClick={() => {
          setActiveMenu(null);
          setMobileNavOpen(false);
          if (isSearchOpen) closeSearch();
        }}
      >
        <div aria-hidden="true" className="marketing-menu-underlay hidden">
          <div className={cn("absolute inset-x-0 top-0 h-[100lvh] bg-background/90 backdrop-blur-2xl [-webkit-backdrop-filter:var(--tw-backdrop-blur)]", searchBackdrop && "marketing-search-backdrop")} />
        </div>
      </motion.div>

      <header
        ref={headerRef}
        className="fixed top-0 left-0 z-50 w-full overflow-visible select-none [--panel-top:3rem] sm:[--panel-top:4rem]"
        style={{ width: "calc(100% - var(--scrollbar-compensation, 0px))" }}
        onMouseLeave={handleMouseLeave}
      >
        {/* One blur layer spans the toolbar and animated menu at fractional zoom. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-background/90 backdrop-blur-2xl [-webkit-backdrop-filter:var(--tw-backdrop-blur)] transition-colors duration-200"
        />
        <div className="max-w-[1500px] mx-auto px-6 sm:px-8">
          <div
            className={cn(
              "h-12 sm:h-16 flex items-center justify-between relative overflow-visible border-b transition-colors duration-200",
              scrolled && !isLocked ? "border-border/80" : "border-transparent"
            )}
          >
            {/* Left Brand Logo & Main Nav Items */}
            <div className="flex items-center gap-6">
              <Link
                ref={logoRef}
                href="/"
                onMouseEnter={() => {
                  setActiveMenu(null);
                  setHoveredNav(null);
                }}
                onClick={() => {
                  setActiveMenu(null);
                  setHoveredNav(null);
                  closeSearch();
                }}
                aria-label="CloseAI"
                className={cn(
                  "flex items-center rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground",
                  isSearchOpen
                    ? "w-10 h-10 justify-center -ml-1.5"
                    : "gap-1 -ml-1.5 px-1.5 py-1"
                )}
              >
                {isSearchOpen ? (
                  <CloseAIIcon
                    size={25}
                    className="w-5 h-5 hover:opacity-90 transition-colors"
                  />
                ) : (
                  <span className="font-medium text-xl leading-none tracking-tight text-foreground hover:opacity-90 -translate-y-[1px]">
                    CloseAI
                  </span>
                )}
              </Link>

              {/* Desktop Navigation */}
              {!isSearchOpen && (
                <nav
                  className="hidden xl:flex items-center gap-6 translate-y-[1px]"
                  onMouseLeave={() => setHoveredNav(null)}
                >
                  {/* Research */}
                  <div className="relative flex items-center">
                    <button
                      type="button"
                      role="link"
                      onMouseEnter={() => {
                        setHoveredNav("research");
                        handleMouseEnter("research");
                      }}
                      onClick={() => {
                        setActiveMenu(null);
                        setHoveredNav(null);
                        setIsSearchOpen(false);
                        router.push("/research/overview");
                      }}
                      className={cn(
                        "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground flex items-center whitespace-nowrap",
                        !currentActiveNav || currentActiveNav === "research"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <span>Research</span>
                    </button>
                    {renderMenuChevron("research", "Research")}
                  </div>

                  {/* Products */}
                  <div className="relative flex items-center">
                    <button
                      type="button"
                      role="link"
                      onMouseEnter={() => {
                        setHoveredNav("products");
                        handleMouseEnter("products");
                      }}
                      onClick={() => {
                        setActiveMenu(null);
                        setHoveredNav(null);
                        setIsSearchOpen(false);
                        router.push(user ? "/c" : "/gc");
                      }}
                      className={cn(
                        "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground flex items-center whitespace-nowrap",
                        !currentActiveNav || currentActiveNav === "products"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <span>Products</span>
                    </button>
                    {renderMenuChevron("products", "Products")}
                  </div>

                  {/* Business */}
                  <div className="relative flex items-center">
                    <button
                      type="button"
                      role="link"
                      onMouseEnter={() => {
                        setHoveredNav("business");
                        handleMouseEnter("business");
                      }}
                      onClick={() => {
                        setActiveMenu(null);
                        setHoveredNav(null);
                        setIsSearchOpen(false);
                        router.push("/business/enterprise");
                      }}
                      className={cn(
                        "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground flex items-center whitespace-nowrap",
                        !currentActiveNav || currentActiveNav === "business"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <span>Business</span>
                    </button>
                    {renderMenuChevron("business", "Business")}
                  </div>

                  {/* Developers */}
                  <div className="relative flex items-center">
                    <button
                      type="button"
                      role="link"
                      onMouseEnter={() => {
                        setHoveredNav("developers");
                        handleMouseEnter("developers");
                      }}
                      onClick={() => {
                        setActiveMenu(null);
                        setHoveredNav(null);
                        setIsSearchOpen(false);
                        router.push("/product/api-docs");
                      }}
                      className={cn(
                        "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground flex items-center whitespace-nowrap",
                        !currentActiveNav || currentActiveNav === "developers"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <span>Developers</span>
                    </button>
                    {renderMenuChevron("developers", "Developers")}
                  </div>

                  {/* Company */}
                  <div className="relative flex items-center">
                    <button
                      type="button"
                      role="link"
                      onMouseEnter={() => {
                        setHoveredNav("company");
                        handleMouseEnter("company");
                      }}
                      onClick={() => {
                        setActiveMenu(null);
                        setHoveredNav(null);
                        setIsSearchOpen(false);
                        router.push("/company/about");
                      }}
                      className={cn(
                        "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground flex items-center whitespace-nowrap",
                        !currentActiveNav || currentActiveNav === "company"
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      <span>Company</span>
                    </button>
                    {renderMenuChevron("company", "Company")}
                  </div>

                  {/* Foundation (Non-dropdown link: closes menu immediately on hover) */}
                  <button
                    type="button"
                    role="link"
                    ref={foundationRef}
                    onMouseEnter={() => {
                      setHoveredNav("foundation");
                      setActiveMenu(null);
                    }}
                    onClick={() => {
                      setActiveMenu(null);
                      setHoveredNav(null);
                      setIsSearchOpen(false);
                      router.push("/foundation");
                    }}
                    className={cn(
                      "text-base transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground",
                      !currentActiveNav || currentActiveNav === "foundation"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    Foundation
                  </button>

                  {/* Search / Close Toggle in Navigation */}
                  <button
                    onMouseEnter={() => {
                      setHoveredNav(null);
                      setActiveMenu(null);
                    }}
                    onClick={() => {
                      setActiveMenu(null);
                      if (isSearchOpen) {
                        closeSearch();
                      } else {
                        setIsSearchOpen(true);
                      }
                    }}
                    className="w-10 h-10 rounded-full transition-colors cursor-pointer flex items-center justify-center text-foreground hover:opacity-90 transition-all outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                    aria-label={isSearchOpen ? "Close search" : "Open search"}
                  >
                    <AnimatedSearchClose
                      isOpen={Boolean(search.trim())}
                      size={20}
                    />
                  </button>
                </nav>
              )}
            </div>

            {isSearchOpen ? (
              <button
                type="button"
                onClick={closeSearch}
                className="w-10 h-10 rounded-full border border-border/80 dark:[[data-marketing-guest=true]_&]:border-white/10 bg-card hover:bg-secondary dark:hover:bg-[#202020] dark:[[data-marketing-guest=true]_&]:hover:bg-[#404040] text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center justify-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <>
                {/* Right CTA Actions */}
                <div
                  className="hidden xl:flex items-center gap-3 overflow-visible"
                  onMouseEnter={() => {
                    setActiveMenu(null);
                    setHoveredNav(null);
                  }}
                >
                  {loading ? (
                    <>
                      <div className="w-[111px] h-[38px] rounded-full bg-secondary dark:bg-neutral-800/80 animate-pulse shrink-0 hidden sm:block" />
                      <div className="w-[121px] h-[36px] rounded-full bg-secondary dark:bg-neutral-800/80 animate-pulse shrink-0 hidden sm:block" />
                    </>
                  ) : user ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setLogoutModalOpen(true)}
                        className="flex h-10 px-4 items-center justify-center rounded-full border border-border/80 bg-card px-4 text-base font-normal text-card-foreground transition-colors hover:bg-secondary dark:bg-[#101010] dark:hover:bg-[#202020] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      >
                        <span>Log out</span>
                      </button>

                      <Link
                        href="/c"
                        className="group rounded-full h-10 px-4 text-base font-medium bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 transition-colors cursor-pointer inline-flex items-center gap-0.5 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      >
                        <span>CloseAI chat</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <div
                        className={cn("relative flex items-center", isHomePage && "mr-3")}
                        onMouseEnter={() => handleMouseEnter("login")}
                        onMouseLeave={(event) => {
                          if (!event.currentTarget.querySelector(":focus-visible")) closeLoginMenu();
                        }}
                        onBlur={(event) => {
                          if (!event.currentTarget.contains(event.relatedTarget)) closeLoginMenu();
                        }}
                      >
                        <button
                          type="button"
                          aria-haspopup={isHomePage ? "dialog" : undefined}
                          aria-expanded={activeMenu === "login"}
                          onKeyDown={(event) => {
                            if (!isHomePage || event.key !== "Enter") return;
                            event.preventDefault();
                            if (!event.repeat) handleLogin();
                          }}
                          onClick={() => toggleMenu("login")}
                          className={cn(
                            isHomePage
                              ? "inline-flex items-center justify-center text-base hover:opacity-90 transition-opacity -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground cursor-pointer select-none"
                              : "flex h-10 px-4 items-center justify-center gap-1 rounded-full border border-border/80 dark:border-white/10 px-4 text-base font-normal text-foreground transition-colors bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                            activeMenu === "login" &&
                              (isHomePage
                                ? "opacity-90"
                                : "bg-secondary dark:bg-[#404040]")
                          )}
                        >
                          <span>Log in</span>
                          {!isHomePage && (
                            <AnimatedChevron open={activeMenu === "login"} size={20} />
                          )}
                        </button>
                        {isHomePage && renderMenuChevron("login", "Log in")}
                        <HeaderDrawer
                          open={activeMenu === "login"}
                          panelKey="login"
                          className={cn(
                            "absolute top-full z-[51] w-[200px] pt-2",
                            isHomePage ? "-right-5" : "right-0"
                          )}
                          bodyClassName={cn(
                            "rounded-sm ring-1 ring-inset ring-border/80 dark:ring-white/10 bg-background/90 backdrop-blur-2xl [-webkit-backdrop-filter:var(--tw-backdrop-blur)]",
                            !isHomePage && "bg-card/90"
                          )}
                          showDivider={false}
                          scrolled={scrolled}
                          isSearch={false}
                        >
                          <div className="space-y-0.5 px-2 pt-1.5 pb-2 select-none">
                            <button
                              type="button"
                              onClick={handleLogin}
                              className={cn(
                                "flex w-full h-10 items-center rounded-xl px-4 text-left text-base font-normal text-foreground outline-none transition-colors duration-75 hover:bg-secondary focus:bg-secondary cursor-pointer",
                                !isHomePage && "dark:hover:bg-[#404040] dark:focus:bg-[#404040]"
                              )}
                            >
                              CloseAI chat
                            </button>
                            <button
                              type="button"
                              aria-disabled="true"
                              className={cn(
                                "flex w-full h-10 items-center rounded-xl px-4 text-left text-base font-normal text-foreground outline-none transition-colors duration-75 hover:bg-secondary focus:bg-secondary cursor-not-allowed opacity-60",
                                !isHomePage && "dark:hover:bg-[#404040] dark:focus:bg-[#404040]"
                              )}
                            >
                              <AnimatedComingSoonText
                                label="API platform"
                                comingSoonText="Coming soon"
                              />
                            </button>
                          </div>
                        </HeaderDrawer>
                      </div>

                      {isHomePage && (
                        <Link
                          href="/company/contact"
                          onMouseEnter={() => handleMouseEnter(null)}
                          className="flex h-10 px-4 items-center justify-center rounded-full border border-border/80 dark:border-white/10 px-4 text-base font-normal text-foreground transition-colors bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                        >
                          Talk to us
                        </Link>
                      )}

                      {isHomePage ? (
                        <Link
                          href={user ? "/c" : "/gc"}
                          target="_blank"
                          rel="noopener noreferrer"
                          onMouseEnter={() => handleMouseEnter(null)}
                          className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black flex items-center justify-center gap-1 text-base font-medium cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background hover:opacity-90 active:opacity-60 transition-colors"
                        >
                          <span>Try it for free</span>
                          <AnimatedArrowUpRight size={20} />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onMouseEnter={() => handleMouseEnter(null)}
                          onClick={handleLogin}
                          className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black flex items-center justify-center text-base font-medium cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background hover:opacity-90 active:opacity-60 transition-colors"
                        >
                          <span>Sign up for free</span>
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Mobile Menu Toggle (Panel icon + Search) */}
                <div className="flex items-center gap-1 xl:hidden -mr-2">
                  <button
                    onClick={() => {
                      if (isSearchOpen) {
                        closeSearch();
                      } else {
                        setIsSearchOpen(true);
                      }
                      setMobileNavOpen(false);
                    }}
                    className="w-10 h-10 rounded-full text-foreground hover:opacity-90 transition-colors flex items-center justify-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                    aria-label={isSearchOpen ? "Close search" : "Open search"}
                  >
                    <AnimatedSearchClose
                      isOpen={Boolean(search.trim())}
                      size={20}
                    />
                  </button>
                  <button
                    onClick={() => {
                      closeSearch();
                      setActiveMenu(null);
                      setMobileNavOpen(!mobileNavOpen);
                      setMobileDirection(1);
                      setMobileSubMenu(null);
                    }}
                    className="w-10 h-10 rounded-full text-foreground hover:opacity-90 transition-colors flex items-center justify-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                    aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
                  >
                    <AnimatedPanelToggle open={mobileNavOpen} size={20} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <HeaderDrawer
          open={drawerOpen}
          panelKey={activePanelKey}
          showDivider={!mobileNavOpen}
          scrolled={scrolled}
          isSearch={isSearchOpen}
          onMouseEnter={() => {
            if (activeMenu && timeoutRef.current)
              clearTimeout(timeoutRef.current);
          }}
          onExitComplete={() => setMountedDrawer(null)}
        >
          {/* ---------------------------------------------------------------- */}
          {/* MEGA SEARCH OVERLAY (Consistent with Mega Menu & Privacy Modal) */}
          {/* ---------------------------------------------------------------- */}
          {isSearchOpen && (
            <SearchMegaMenuPanel
              rows={2}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              submittedQuery={submittedQuery}
              isLoading={searchSubmission?.loading ?? false}
              searchResults={searchResults}
              searchInputRef={searchInputRef}
              onRunSearch={runSearch}
              onCloseSearch={closeSearch}
              user={user}
            />
          )}

          {/* ---------------------------------------------------------------- */}
          {/* MEGA MENU DROPDOWNS (Desktop Floating Overlay)            */}
          {/* ---------------------------------------------------------------- */}
          {activeMenu && activeMenu !== "login" && (
            <div
              className="hidden xl:block min-h-[calc(25dvh-var(--panel-top))] max-h-[calc(50dvh-var(--panel-top))] overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y"
              onMouseEnter={() => {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
              }}
            >
              <div className="max-w-[1500px] mx-auto px-6 sm:px-8">
                <div className="py-10 nav-dropdown-group">
                  {/* RESEARCH MEGA MENU */}
                  {activeMenu === "research" && (
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: foundationOffset
                          ? `${foundationOffset}px 1fr`
                          : "minmax(280px, 1fr) 1fr",
                      }}
                    >
                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Explore Research
                        </p>
                        <ul className="space-y-4">
                          <li>
                            <Link
                              href="/research/overview"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Research Index
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Research Overview
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Economic Research
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Latest Advancements
                        </p>
                        <ul className="space-y-3 text-base">
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Skydive
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              GPT-6.3 Astra
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              GPT-6.2 Astra
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              GPT-6.2 Sol
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              GPT-6.1 Terra
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              GPT-6 Astra
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* PRODUCTS MEGA MENU (Matching Screenshot 1) */}
                  {activeMenu === "products" && (
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: foundationOffset
                          ? `${foundationOffset}px 1fr`
                          : "minmax(280px, 1fr) 1fr",
                      }}
                    >
                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Explore Products
                        </p>
                        <ul className="space-y-4">
                          <li>
                            <Link
                              href={user ? "/c" : "/gc"}
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              <span>CloseAI chat</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/product/features"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Codex
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/product/features"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Dots
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Resources
                        </p>
                        <ul className="space-y-3 text-base">
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              CloseAI Business
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              ClosAI Foundation
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* BUSINESS MEGA MENU (Matching Screenshot 2) */}
                  {activeMenu === "business" && (
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: foundationOffset
                          ? `${foundationOffset}px 1fr`
                          : "minmax(280px, 1fr) 1fr",
                      }}
                    >
                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Explore Business
                        </p>
                        <ul className="space-y-4">
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Overview
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Solutions
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/product/plans"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Plans
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/company/contact"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Contact Sales
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Customer Support
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Resources
                        </p>
                        <ul className="space-y-3 text-base">
                          <li>
                            <Link
                              href="/business/enterprise"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Customer Stories
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/foundation"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Academy & Guides
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* DEVELOPERS MEGA MENU (Matching Screenshot 3) */}
                  {activeMenu === "developers" && (
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: foundationOffset
                          ? `${foundationOffset}px 1fr`
                          : "minmax(280px, 1fr) 1fr",
                      }}
                    >
                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Explore Developers
                        </p>
                        <ul className="space-y-4">
                          <li>
                            <Link
                              href="/product/api-docs"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              APIs Platform
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/research/overview"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Open Models
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/product/api-docs"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              <span>App SDKs</span>
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Resources
                        </p>
                        <ul className="space-y-3 text-base">
                          <li>
                            <Link
                              href="/company/blogs"
                              onClick={() => setActiveMenu(null)}
                              className="inline-flex items-center text-foreground transition-colors"
                            >
                              <span>Developer Blogs</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/company/blogs"
                              onClick={() => setActiveMenu(null)}
                              className="inline-flex items-center text-foreground transition-colors"
                            >
                              <span>Developer Showcase</span>
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* COMPANY MEGA MENU (Matching Screenshot 4) */}
                  {activeMenu === "company" && (
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: foundationOffset
                          ? `${foundationOffset}px 1fr`
                          : "minmax(280px, 1fr) 1fr",
                      }}
                    >
                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Explore Company
                        </p>
                        <ul className="space-y-4">
                          <li>
                            <Link
                              href="/company/about"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              About Us
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/company/careers"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              <span>Careers</span>
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/company/contact"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              Contact Us
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/company/brand"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setActiveMenu(null)}
                              className="text-2xl font-medium text-foreground transition-colors"
                            >
                              <span>Brand</span>
                              <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="text-base font-medium text-muted-foreground tracking-tight mb-5">
                          Resources
                        </p>
                        <ul className="space-y-3 text-base">
                          <li>
                            <Link
                              href="/policy/terms"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Terms of Use
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/policy/privacy"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Privacy Policy
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/policy/cookies"
                              onClick={() => setActiveMenu(null)}
                              className="text-foreground transition-colors"
                            >
                              Cookie Policy
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* MOBILE NAVIGATION DRAWER                            */}
          {/* ---------------------------------------------------------------- */}
          {mobileNavOpen && (
            <div className="xl:hidden relative h-[calc(100dvh-var(--panel-top))] overflow-x-clip select-none">
              <AnimatePresence initial={false} custom={mobileDirection}>
                {mobileSubMenu === null ? (
                  /* LEVEL 1: MAIN NAVIGATION LIST (Image 3) */
                  <MobileNavSlide key="home" direction={mobileDirection}>
                    <div className="grow shrink-0 py-6 flex flex-col justify-between">
                      <div className="space-y-4 pt-2 nav-dropdown-group">
                        <button
                          onClick={() => navigateMobileSubMenu("research")}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Research</span>
                        </button>
                        <button
                          onClick={() => navigateMobileSubMenu("products")}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Products</span>
                        </button>
                        <button
                          onClick={() => navigateMobileSubMenu("business")}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Business</span>
                        </button>
                        <button
                          onClick={() => navigateMobileSubMenu("developers")}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Developers</span>
                        </button>
                        <button
                          onClick={() => navigateMobileSubMenu("company")}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Company</span>
                        </button>
                        <Link
                          href="/foundation"
                          onClick={() => setMobileNavOpen(false)}
                          className="w-full text-left text-3xl sm:text-4xl font-medium tracking-tight text-foreground transition-colors flex items-center justify-between py-1.5"
                        >
                          <span>Foundation</span>
                        </Link>
                      </div>

                      <div className="pt-8 border-t border-border/80 space-y-4 pb-4">
                        {user ? (
                          <>
                            <Link
                              href="/c"
                              onClick={() => setMobileNavOpen(false)}
                              className="block text-3xl sm:text-4xl font-medium text-foreground hover:text-muted-foreground transition-colors py-1 text-left w-full cursor-pointer"
                            >
                              <span>CloseAI chat</span>
                            </Link>

                            <button
                              onClick={() => {
                                setMobileNavOpen(false);
                                setLogoutModalOpen(true);
                              }}
                              className="block text-3xl sm:text-4xl font-normal text-foreground hover:text-muted-foreground transition-colors py-1 text-left w-full cursor-pointer"
                            >
                              Log out
                            </button>
                          </>
                        ) : (
                          <>
                            {isHomePage ? (
                              <Link
                                href="/gc"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setMobileNavOpen(false)}
                                className="text-3xl sm:text-4xl font-medium text-foreground hover:opacity-90 transition-colors py-1 text-left cursor-pointer"
                              >
                                <span>Try it for free</span>
                                <AnimatedArrowUpRight size={25} />
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setMobileNavOpen(false);
                                  openLoginModal();
                                }}
                                className="block text-3xl sm:text-4xl font-medium text-foreground hover:opacity-90 transition-colors py-1 text-left w-full cursor-pointer"
                              >
                                Sign up for free
                              </button>
                            )}
                            {isHomePage && (
                              <Link
                                href="/company/contact"
                                onClick={() => setMobileNavOpen(false)}
                                className="block text-3xl sm:text-4xl font-normal text-foreground hover:opacity-90 transition-colors py-1 text-left w-full cursor-pointer"
                              >
                                <span>Talk to us</span>
                              </Link>
                            )}

                            <button
                              type="button"
                              onClick={() => navigateMobileSubMenu("login")}
                              className="block text-3xl sm:text-4xl font-normal text-foreground hover:opacity-90 transition-colors py-1 text-left w-full cursor-pointer"
                            >
                              Log in
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </MobileNavSlide>
                ) : (
                  /* LEVEL 2: CATEGORY SUBMENU (Image 5) */
                  <MobileNavSlide
                    key={`sub:${mobileSubMenu}`}
                    direction={mobileDirection}
                  >
                    <div className="grow shrink-0 py-6 flex flex-col justify-between">
                      <div className="space-y-6">
                        {/* Top Back Navigation Button */}
                        <button
                          onClick={() => navigateMobileSubMenu(null)}
                          className="flex items-center gap-1 text-base font-medium text-foreground hover:opacity-90 transition-colors cursor-pointer mb-6"
                        >
                          <ChevronLeft className="w-5 h-5 transition-colors" />
                          <span>Home</span>
                        </button>

                        {mobileSubMenu === "research" && (
                          <div className="space-y-6 nav-dropdown-group">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Explore Research
                              </div>
                              <div className="space-y-3">
                                {[
                                  {
                                    label: "Research Index",
                                    icon: (
                                      <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                    ),
                                    href: "/research/overview",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                  },
                                  {
                                    label: "Research Overview",
                                    icon: (
                                      <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                    ),
                                    href: "/research/overview",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                  },
                                  {
                                    label: "Economic Research",
                                    href: "/research/overview",
                                  },
                                ].map((item, i) => (
                                  <Link
                                    key={i}
                                    href={item.href}
                                    target={item.target}
                                    rel={item.rel}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                  >
                                    {item.label}
                                    {item.icon}
                                  </Link>
                                ))}
                              </div>
                            </div>

                            <div className="pt-4 border-t border-border/80">
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Latest Advancements
                              </div>
                              <div className="space-y-2.5">
                                {[
                                  {
                                    label: "Skydive",
                                    href: "/research/overview",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                  },
                                  {
                                    label: "GPT-6.3 Astra",
                                    icon: (
                                      <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                    ),
                                    href: "/research/overview",
                                  },
                                  {
                                    label: "GPT-6.2 Astra",
                                    href: "/research/overview",
                                  },
                                  {
                                    label: "GPT-6.2 Sol",
                                    href: "/research/overview",
                                  },
                                  {
                                    label: "GPT-6.1 Terra",
                                    href: "/research/overview",
                                  },
                                  {
                                    label: "GPT-6 Astra",
                                    href: "/research/overview",
                                  },
                                ].map((adv, i) => (
                                  <Link
                                    key={i}
                                    href={adv.href}
                                    target={adv.target}
                                    rel={adv.rel}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-base font-medium text-foreground transition-colors"
                                  >
                                    {adv.label}
                                    {adv.icon}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {mobileSubMenu === "products" && (
                          <div className="space-y-6 nav-dropdown-group">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Explore Products
                              </div>
                              <div className="space-y-3">
                                <Link
                                  href={user ? "/c" : "/gc"}
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  <span>CloseAI Chat</span>
                                </Link>
                                <Link
                                  href="/product/features"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  Codex
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                                <Link
                                  href="/product/features"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  Dots
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-border/80">
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Resources
                              </div>
                              <div className="space-y-2.5">
                                {[
                                  {
                                    label: "CloseAI Business",
                                    href: "/business/enterprise",
                                  },
                                  {
                                    label: "CloseAI Foundation",
                                    href: "/business/enterprise",
                                  },
                                ].map((adv, i) => (
                                  <Link
                                    key={i}
                                    href={adv.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-base font-medium text-foreground transition-colors"
                                  >
                                    {adv.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {mobileSubMenu === "business" && (
                          <div className="space-y-6 nav-dropdown-group">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Explore Business
                              </div>
                              <div className="space-y-3">
                                {[
                                  {
                                    label: "Overview",
                                    href: "/business/enterprise",
                                  },
                                  {
                                    label: "Solutions",
                                    href: "/business/enterprise",
                                  },
                                  {
                                    label: "Plans",
                                    href: "/product/plans",
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    icon: (
                                      <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                    ),
                                  },
                                  {
                                    label: "Contact Sales",
                                    href: "/company/contact",
                                  },
                                  {
                                    label: "Customer Support",
                                    href: "/business/enterprise",
                                  },
                                ].map((item, i) => (
                                  <Link
                                    key={i}
                                    href={item.href}
                                    target={item.target}
                                    rel={item.rel}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                  >
                                    {item.label}
                                    {item.icon}
                                  </Link>
                                ))}
                              </div>
                            </div>

                            <div className="pt-4 border-t border-border/80">
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Resources
                              </div>
                              <div className="space-y-2.5">
                                {[
                                  {
                                    label: "API Platform",
                                    href: "/product/api-docs",
                                  },
                                  {
                                    label: "Academy & Guides",
                                    href: "/foundation",
                                  },
                                ].map((adv, i) => (
                                  <Link
                                    key={i}
                                    href={adv.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-base font-medium text-foreground transition-colors"
                                  >
                                    {adv.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {mobileSubMenu === "developers" && (
                          <div className="space-y-6 nav-dropdown-group">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Explore Developers
                              </div>
                              <div className="space-y-3">
                                <Link
                                  href="/product/api-docs"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  APIs Platform
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                                <Link
                                  href="/research/overview"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  Open Models
                                </Link>
                                <Link
                                  href="/product/api-docs"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  <span>App SDKs</span>
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-border/80">
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Resources
                              </div>
                              <div className="space-y-2.5">
                                {[
                                  {
                                    label: "Developer Blogs",
                                    href: "/company/blogs",
                                  },
                                  {
                                    label: "Developer Showcase",
                                    href: "/company/blogs",
                                  },
                                ].map((adv, i) => (
                                  <Link
                                    key={i}
                                    href={adv.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-base font-medium text-foreground transition-colors"
                                  >
                                    {adv.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {mobileSubMenu === "company" && (
                          <div className="space-y-6 nav-dropdown-group">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Explore Company
                              </div>
                              <div className="space-y-3">
                                <Link
                                  href="/company/about"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  About Us
                                </Link>
                                <Link
                                  href="/company/careers"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  <span>Careers</span>
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                                <Link
                                  href="/company/contact"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  Contact Us
                                </Link>
                                <Link
                                  href="/company/brand"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileNavOpen(false)}
                                  className="block text-2xl sm:text-3xl font-medium tracking-tight text-foreground transition-colors py-1"
                                >
                                  <span>Brand</span>
                                  <AnimatedArrowUpRight className="w-5 h-5 transition-colors" />
                                </Link>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-border/80">
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Resources
                              </div>
                              <div className="space-y-2.5">
                                {[
                                  {
                                    label: "Terms of Use",
                                    href: "/policy/terms",
                                  },
                                  {
                                    label: "Privacy Policy",
                                    href: "/policy/privacy",
                                  },
                                  {
                                    label: "Cookie Policy",
                                    href: "/policy/cookies",
                                  },
                                ].map((adv, i) => (
                                  <Link
                                    key={i}
                                    href={adv.href}
                                    onClick={() => setMobileNavOpen(false)}
                                    className="block text-base font-medium text-foreground transition-colors"
                                  >
                                    {adv.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {mobileSubMenu === "login" && (
                          <div className="space-y-6">
                            <div>
                              <div className="text-base uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                                Log in
                              </div>
                              <div className="space-y-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMobileNavOpen(false);
                                    setMobileSubMenu(null);
                                    openLoginModal();
                                  }}
                                  className="block text-left text-2xl sm:text-3xl font-medium tracking-tight text-foreground hover:opacity-90 transition-colors py-1 cursor-pointer w-full outline-none"
                                >
                                  CloseAI chat
                                </button>
                                <button
                                  type="button"
                                  className="block text-left text-2xl sm:text-3xl font-medium tracking-tight text-foreground py-1 cursor-not-allowed opacity-60 w-full outline-none"
                                >
                                  <AnimatedComingSoonText
                                    label="API platform"
                                    comingSoonText="Coming soon"
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </MobileNavSlide>
                )}
              </AnimatePresence>
            </div>
          )}
        </HeaderDrawer>
      </header>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        open={logoutModalOpen}
        onOpenChange={setLogoutModalOpen}
        onConfirm={async () => {
          await signOut("/");
        }}
        userName={
          user?.user_metadata?.name ||
          user?.user_metadata?.full_name ||
          user?.email?.split("@")[0]
        }
        userEmail={user?.email}
        userAvatar={user?.user_metadata?.avatar_url}
        variant="auth"
      />
    </>
  );
}

export default MarketingHeader;
