"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MarketingHeader } from "@/components/marketing/header";
import { Footer } from "@/components/marketing/footer";
import {
  AnimatedArrow,
  AnimatedArrowUpRight,
  AnimatedComingSoonText,
} from "@/components/ui/animated";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  ArrowUp,
  Search,
  Loader,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DictationButton,
  useDictation,
  useTextareaScrollMask,
} from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [heroPrompt, setHeroPrompt] = useState("");
  const heroTextareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    scrollMaskClass: heroScrollMaskClass,
    updateScrollMask: updateHeroScrollMask,
  } = useTextareaScrollMask(heroTextareaRef, [heroPrompt]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isListening, dictationEnabled, toggleDictation, stopDictation } =
    useDictation({
      value: heroPrompt,
      onChange: setHeroPrompt,
      disabled: isSubmitting,
    });

  // "More" pill state: when clicked, converts to "Search with CloseAI" (like API platform type)
  const [isMoreExpanded, setIsMoreExpanded] = useState(false);

  // Hover-dims-siblings state, one per grid section
  const [hoveredSpotlight, setHoveredSpotlight] = useState<number | null>(null);
  const [hoveredNews, setHoveredNews] = useState<number | null>(null);
  const [hoveredResearch, setHoveredResearch] = useState<number | null>(null);
  const [hoveredBusiness, setHoveredBusiness] = useState<number | null>(null);

  // Equal space below both images keeps their bottom edges aligned at the sticky stop.
  const [captionDifference, setCaptionDifference] = useState(0);
  const leftCaptionRef = useRef<HTMLDivElement>(null);
  const lastCaptionRef = useRef<HTMLDivElement>(null);

  // Full-screen Voyager scroll-to-card choreography refs
  const mainRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const spotlightSectionRef = useRef<HTMLElement>(null);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const slotMediaRef = useRef<HTMLDivElement>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);
  const overlayContainerRef = useRef<HTMLDivElement>(null);
  const overlayBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const left = leftCaptionRef.current;
    const last = lastCaptionRef.current;
    if (!left || !last) return;

    const observer = new ResizeObserver(() => {
      setCaptionDifference(
        left.getBoundingClientRect().height - last.getBoundingClientRect().height
      );
    });
    observer.observe(left);
    observer.observe(last);
    return () => observer.disconnect();
  }, []);

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

  useIsomorphicLayoutEffect(() => {
    const main = mainRef.current;
    const runway = runwayRef.current;
    const heroSection = heroSectionRef.current;
    const section = spotlightSectionRef.current;
    const leftCol = leftColumnRef.current;
    const slotMedia = slotMediaRef.current;
    const leftCaption = leftCaptionRef.current;
    const rightCol = rightColumnRef.current;
    const overlayContainer = overlayContainerRef.current;
    const overlayBox = overlayBoxRef.current;

    if (
      !main ||
      !runway ||
      !heroSection ||
      !section ||
      !leftCol ||
      !slotMedia ||
      !leftCaption ||
      !rightCol ||
      !overlayContainer ||
      !overlayBox
    ) {
      return;
    }

    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const smMq = window.matchMedia("(min-width: 640px)");
    const EXPAND_END = 0.35;
    let rafId = 0;
    let metrics = {
      landingScroll: 1,
      startX: 0,
      startY: 0,
      startW: 0,
      startH: 0,
      startRadius: 2,
      stageW: 0,
      stageH: 0,
      targetX: 0,
      targetY: 0,
      targetW: 0,
      targetH: 0,
      targetRadius: 2,
    };

    const clearToSettled = () => {
      overlayBox.style.visibility = "hidden";
      overlayBox.style.pointerEvents = "none";
      slotMedia.style.visibility = "";
      heroSection.style.opacity = "";
      heroSection.style.transform = "";
      leftCaption.style.opacity = "";
      leftCaption.style.transform = "";
      rightCol.style.opacity = "";
      rightCol.style.transform = "";
    };

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const easeInOutQuad = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const applyProgress = () => {
      if (!mq.matches) {
        clearToSettled();
        return;
      }

      const p = clamp01(window.scrollY / metrics.landingScroll);
      if (p >= 0.999) {
        clearToSettled();
        return;
      }

      let x: number;
      let y: number;
      let w: number;
      let h: number;
      let r: number;
      let revealProgress: number;

      if (p <= EXPAND_END) {
        // Phase 1: card matching Blogs/Careers (max-w-[1500px], aspect-video sm:aspect-[20/9]) expands to full-bleed.
        const e1 = easeInOutQuad(p / EXPAND_END);
        x = lerp(metrics.startX, 0, e1);
        y = lerp(metrics.startY, 0, e1);
        w = lerp(metrics.startW, metrics.stageW, e1);
        h = lerp(metrics.startH, metrics.stageH, e1);
        r = lerp(metrics.startRadius, 0, e1);
        revealProgress = 0;
      } else {
        // Phase 2: full-bleed image smoothly shrinks down into its left spotlight card slot.
        const t2 = (p - EXPAND_END) / (1 - EXPAND_END);
        const e2 = 1 - Math.pow(1 - t2, 1.8);
        x = lerp(0, metrics.targetX, e2);
        y = lerp(0, metrics.targetY, e2);
        w = lerp(metrics.stageW, metrics.targetW, e2);
        h = lerp(metrics.stageH, metrics.targetH, e2);
        r = lerp(0, metrics.targetRadius, e2);
        revealProgress = clamp01((t2 - 0.55) / 0.45);
      }

      overlayBox.style.position = "absolute";
      overlayBox.style.left = "0px";
      overlayBox.style.top = "0px";
      overlayBox.style.visibility = "visible";
      overlayBox.style.pointerEvents = "auto";
      overlayBox.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      overlayBox.style.width = `${w}px`;
      overlayBox.style.height = `${h}px`;
      overlayBox.style.borderRadius = `${r}px`;

      slotMedia.style.visibility = "hidden";

      heroSection.style.opacity = String(revealProgress);
      heroSection.style.transform = `translate3d(0, ${(1 - revealProgress) * 16}px, 0)`;

      leftCaption.style.opacity = String(revealProgress);
      leftCaption.style.transform = `translate3d(0, ${(1 - revealProgress) * 16}px, 0)`;

      rightCol.style.opacity = String(revealProgress);
      rightCol.style.transform = `translate3d(0, ${(1 - revealProgress) * 28}px, 0)`;
    };

    const measure = () => {
      if (!mq.matches) {
        clearToSettled();
        return;
      }

      const headerH = parseFloat(getComputedStyle(main).paddingTop) || 0;
      const heroDocTop = heroSection.getBoundingClientRect().top + window.scrollY;
      const spotlightDocTop = section.getBoundingClientRect().top + window.scrollY;
      const landingScroll = Math.max(1, heroDocTop - headerH);

      const overlayRect = overlayContainer.getBoundingClientRect();
      const stageW = overlayRect.width;
      const stageH = Math.max(1, overlayRect.height);
      const padY = parseFloat(getComputedStyle(overlayContainer).paddingTop) || 0;
      const sectionRect = section.getBoundingClientRect();
      const sectionCs = getComputedStyle(section);
      const sectionPadL = parseFloat(sectionCs.paddingLeft) || 0;
      const sectionPadR = parseFloat(sectionCs.paddingRight) || 0;
      const startX = sectionRect.left + sectionPadL;
      const startW = Math.max(1, sectionRect.width - sectionPadL - sectionPadR);
      const startAspect = smMq.matches ? 20 / 9 : 16 / 9;
      const startH = Math.max(1, Math.min(stageH - padY * 2, startW / startAspect));
      const startY = (stageH - startH) / 2;
      const prevRadius = overlayBox.style.borderRadius;
      overlayBox.style.borderRadius = "";
      const startRadius =
        parseFloat(getComputedStyle(overlayBox).borderTopLeftRadius) || 0;
      overlayBox.style.borderRadius = prevRadius;

      const slotRect = slotMedia.getBoundingClientRect();
      const leftColPaddingTop = parseFloat(getComputedStyle(leftCol).paddingTop) || 0;
      const targetRadius = parseFloat(getComputedStyle(slotMedia).borderTopLeftRadius) || 2;

      metrics = {
        landingScroll,
        startX,
        startY,
        startW,
        startH,
        startRadius,
        stageW,
        stageH,
        targetX: slotRect.left,
        targetY: spotlightDocTop - heroDocTop + leftColPaddingTop,
        targetW: slotRect.width,
        targetH: slotRect.height,
        targetRadius,
      };

      applyProgress();
    };

    const scheduleApply = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyProgress();
      });
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(slotMedia);
    resizeObserver.observe(heroSection);
    resizeObserver.observe(section);
    resizeObserver.observe(runway);
    resizeObserver.observe(overlayContainer);

    window.addEventListener("scroll", scheduleApply, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    mq.addEventListener("change", measure);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleApply);
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, []);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = heroPrompt.trim();
    if (!prompt || isSubmitting) return;

    stopDictation();
    setIsSubmitting(true);
    const targetUrl = user
      ? `/c?q=${encodeURIComponent(prompt)}`
      : `/gc?q=${encodeURIComponent(prompt)}`;
    router.push(targetUrl);
  };

  const quickPills = [
    {
      id: "talk",
      label: "Ask CloseAI",
      prompt:
        "Explain the latest frontier AI models and reasoning capabilities",
    },
    {
      id: "research",
      label: "Research",
      prompt: "Summarize recent breakthrough papers in AI alignment and safety",
    },
    {
      id: "api",
      label: "API platform",
      prompt: "How do I get started with the API and developer platform?",
      // disabled: true,
      // hoverText: "Coming soon",
    },
    {
      id: "business",
      label: "Business",
      prompt: "How does closeAI help enterprises with secure AI solutions?",
    },
    isMoreExpanded
      ? {
          id: "more",
          label: "Search CloseAI",
          prompt:
            "Explore all closeAI features, enterprise solutions, and tools",
          disabled: true,
          hoverText: "Coming soon",
        }
      : {
          id: "more",
          label: "More",
          prompt:
            "Explore all closeAI features, enterprise solutions, and tools",
        },
  ];

  // DiceBear glass avatars
  const glassAvatar = (seed: string) =>
    `https://api.dicebear.com/10.x/glass/svg?seed=${encodeURIComponent(
      seed
    )}`;

  return (
    <div
      data-marketing-guest={!user}
      className="[--marketing-header-height:3rem] sm:[--marketing-header-height:4rem] min-h-screen bg-background text-foreground flex flex-col select-none antialiased"
    >
      <MarketingHeader />

      <main
        ref={mainRef}
        className="flex-1 pt-[var(--marketing-header-height)]"
      >
        {/* Full-screen Voyager scroll runway */}
        <div
          ref={runwayRef}
          aria-hidden="true"
          className="h-[calc(100svh-var(--marketing-header-height))] motion-reduce:hidden"
        />

        {/* Fixed Voyager layer: starts matching Blogs/Careers (max-w-[1500px], aspect-video sm:aspect-[20/9], rounded-sm), expands full-screen, then shrinks into the left spotlight slot */}
        <div
          ref={overlayContainerRef}
          className="fixed left-0 top-[var(--marketing-header-height)] bottom-0 z-20 py-6 sm:py-8 pointer-events-none motion-reduce:hidden"
          style={{ right: "var(--scrollbar-compensation, 0px)" }}
        >
          <div className="w-full h-full max-w-[1500px] mx-auto px-6 sm:px-8 flex items-center justify-center">
            <div
              ref={overlayBoxRef}
              className="pointer-events-auto relative w-full aspect-video sm:aspect-[20/9] max-h-full rounded-sm overflow-hidden bg-background will-change-transform"
            >
              <Link
                href="/business/enterprise"
                tabIndex={-1}
                aria-hidden="true"
                className="block relative w-full h-full"
              >
                <Image
                  src="/assets/images/closeai-voyager.png"
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-cover object-center"
                  priority
                />
              </Link>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* HERO PROMPT DOCK */}
        {/* ---------------------------------------------------------------- */}
        <section
          ref={heroSectionRef}
          className="min-h-[calc(100svh-180px)] sm:min-h-[calc(100svh-300px)] lg:min-h-[calc(100vh-350px)] flex flex-col items-center justify-center pt-8 pb-4 px-6 sm:px-8 text-center max-w-4xl mx-auto"
        >
          <h1 className="text-3xl xl:text-4xl font-medium tracking-tight text-foreground mb-8">
            What can I help with?
          </h1>

          {/* Hero Input Card */}
          <form
            onSubmit={handleHeroSubmit}
            className="relative w-full max-w-3xl mx-auto mb-6"
          >
            <div
              className={cn(
                "relative w-full rounded-[25px] sm:rounded-3xl bg-white border border-border/80 dark:border-none p-3 flex items-end gap-2 transition-all cursor-text select-text",
                user ? "dark:bg-[#101010]" : "dark:bg-[#303030] dark:border-white/10",
              )}
            >
              <textarea
                ref={heroTextareaRef}
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
                onScroll={updateHeroScrollMask}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleHeroSubmit(e);
                  }
                }}
                placeholder="Ask CloseAI"
                rows={3}
                disabled={isSubmitting}
                className={cn(
                  "block w-full min-w-0 bg-transparent resize-none text-[17px] font-normal placeholder:text-muted-foreground transition-colors outline-none border-none ring-0 leading-relaxed cursor-text select-text",
                  heroScrollMaskClass
                )}
              />
              <div className="flex items-center justify-end gap-2 shrink-0">
                {dictationEnabled && (
                  <DictationButton
                    isListening={isListening}
                    onToggle={toggleDictation}
                    disabled={isSubmitting}
                    size="lg"
                    tone={user ? "default" : "guest"}
                    preserveFocus
                  />
                )}
                <button
                  type="submit"
                  disabled={!heroPrompt.trim() || isSubmitting}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-none shrink-0 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                    user ? "dark:focus-visible:ring-offset-[#101010]" : "dark:focus-visible:ring-offset-[#303030]",
                    heroPrompt.trim().length > 0 && !isSubmitting
                      ? "bg-foreground text-background cursor-pointer hover:opacity-90 active:opacity-60"
                      : user
                      ? "bg-neutral-300 dark:bg-[#202020] border border-border/80 dark:border-none text-foreground cursor-not-allowed opacity-60"
                      : "bg-neutral-300 dark:bg-[#404040] border border-border/80 dark:border-none text-foreground cursor-not-allowed opacity-60"
                  )}
                  aria-label="Send prompt"
                >
                  {isSubmitting ? (
                    <Loader className="w-5 h-5 animate-spin text-foreground" />
                  ) : (
                    <ArrowUp className="w-5 h-5 stroke-[2.5]" />
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Suggestion Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
            {quickPills.map((pill) => {
              const isSelected =
                !pill.disabled &&
                pill.id !== "talk" &&
                pill.id !== "more" &&
                heroPrompt.trim() === pill.prompt;

              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={(e) => {
                    if (pill.id === "talk") {
                      const dest = user ? "/c" : "/gc";
                      if (e.metaKey || e.ctrlKey) {
                        window.open(dest, "_blank");
                      } else {
                        router.push(dest);
                      }
                      return;
                    }
                    if (pill.id === "more" && !isMoreExpanded) {
                      setIsMoreExpanded(true);
                      return;
                    }
                    if (pill.disabled) return;
                    setHeroPrompt(pill.prompt);
                  }}
                  className={cn(
                    "h-10 px-4 rounded-full text-base sm:text-base font-normal transition-colors outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background border border-border/80 dark:border-white/10",
                    pill.disabled
                      ? "bg-background hover:bg-secondary text-foreground cursor-not-allowed opacity-60 select-none"
                      : isSelected
                      ? "cursor-pointer bg-secondary text-foreground"
                      : "cursor-pointer bg-background hover:bg-secondary text-muted-foreground"
                  )}
                >
                  {pill.disabled ? (
                    <AnimatedComingSoonText
                      label={pill.label}
                      comingSoonText={pill.hoverText || "Coming soon"}
                      align="center"
                    />
                  ) : (
                    pill.label
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* FEATURED SPOTLIGHT (Sticky Left + Scrolling Right on Medium & Large Screens, Stacked on Mobile) */}
        {/* ---------------------------------------------------------------- */}
        <section
          ref={spotlightSectionRef}
          className="px-6 sm:px-8 max-w-[1500px] mx-auto mt-9 sm:mt-12 pb-20 lg:pb-28"
        >
          <div
            className="relative flex flex-col md:flex-row justify-between gap-8 md:gap-10 lg:gap-12 xl:gap-14"
            onMouseLeave={() => setHoveredSpotlight(null)}
          >
            {/* STICKY LEFT COLUMN TRACK */}
            <div
              ref={leftColumnRef}
              className="w-full md:w-[56%] lg:w-[58%] xl:w-[70%] relative md:sticky md:top-[var(--marketing-header-height)] md:self-start md:pb-[var(--caption-padding)]"
              style={{ "--caption-padding": Math.max(0, -captionDifference) + "px" } as React.CSSProperties}
            >
              <Link
                href="/business/enterprise"
                onMouseEnter={() => setHoveredSpotlight(0)}
                onMouseLeave={() => setHoveredSpotlight(null)}
                className={cn(
                  "block transition-all duration-200",
                  hoveredSpotlight === null || hoveredSpotlight === 0 ? "opacity-100" : "opacity-60"
                )}
              >
                {/* Big Card */}
                <div
                  ref={slotMediaRef}
                  className="relative w-full aspect-[1280/714] rounded-sm overflow-hidden bg-black"
                >
                  <Image
                    src="/assets/images/closeai-voyager.png"
                    alt="Introducing CloseAI Voyager"
                    fill
                    sizes="(min-width: 1280px) 1000px, (min-width: 768px) 60vw, 100vw"
                    className="object-cover object-center"
                    priority
                  />
                </div>

                {/* Left Title & Tag Below Card */}
                <div ref={leftCaptionRef} className="mt-4 flex flex-col gap-5 max-w-3xl">
                  <h2
                    className={cn(
                      "2xl:whitespace-nowrap text-3xl sm:text-4xl xl:text-5xl font-medium tracking-tight leading-snug transition-colors",
                      hoveredSpotlight === null || hoveredSpotlight === 0 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Introducing CloseAI Voyager
                  </h2>
                  <div className="flex items-center gap-2 text-sm xl:text-base text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Release
                    </span>
                    <span>·</span>
                    <span>Dec 21, 2026</span>
                  </div>
                </div>
              </Link>
            </div>

            {/* SCROLLING RIGHT COLUMN: 3 Items Stream (one by one) */}
            <div
              ref={rightColumnRef}
              className="w-full md:w-[36%] lg:w-[38%] xl:w-[30%] flex flex-col gap-8 lg:gap-10 md:pb-[var(--caption-padding)]"
              style={{ "--caption-padding": Math.max(0, captionDifference) + "px" } as React.CSSProperties}
            >

              {/* Item 1 */}
              <Link
                href={user ? "/c" : "/gc"}
                onMouseEnter={() => setHoveredSpotlight(3)}
                onMouseLeave={() => setHoveredSpotlight(null)}
                className={cn(
                  "flex flex-col transition-all duration-200",
                  hoveredSpotlight === null || hoveredSpotlight === 3 ? "opacity-100" : "opacity-60"
                )}
              >
                <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-[#fbfbfb] transition-all duration-300">
                  <Image
                    src="/assets/images/skydive.png"
                    alt="Meet Skydive"
                    fill
                    className="object-cover object-left"
                  />
                </div>
                <div ref={lastCaptionRef} className="mt-3 md:mt-4 flex flex-col gap-2.5 sm:gap-3">
                  <h3
                    className={cn(
                      "text-base sm:text-lg xl:text-xl font-medium leading-snug transition-colors",
                      hoveredSpotlight === null || hoveredSpotlight === 3 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Meet Skydive
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                    <span className="font-medium text-foreground shrink-0">
                      Product
                    </span>
                    <span>·</span>
                    <span className="whitespace-nowrap">Dec 14, 2026</span>
                  </div>
                </div>
              </Link>

              {/* Item 2 */}
               <Link
                href="/research/overview"
                onMouseEnter={() => setHoveredSpotlight(1)}
                onMouseLeave={() => setHoveredSpotlight(null)}
                className={cn(
                  "flex flex-col transition-all duration-200",
                  hoveredSpotlight === null || hoveredSpotlight === 1 ? "opacity-100" : "opacity-60"
                )}
              >
                <div
                  className="relative w-full aspect-square rounded-sm overflow-hidden bg-black transition-all duration-300"
                >
                  <Image
                    src="/assets/images/gpt-voice.png"
                    alt="Introducing Live video with GPT Voice"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 md:mt-4 flex flex-col gap-2.5 sm:gap-3">
                  <h3
                    className={cn(
                      "text-base sm:text-lg xl:text-xl font-medium leading-snug transition-colors",
                      hoveredSpotlight === null || hoveredSpotlight === 1 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Introducing Live video with GPT Voice
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                    <span className="font-medium text-foreground shrink-0">
                      Release
                    </span>
                    <span>·</span>
                    <span className="whitespace-nowrap">Dec 18, 2026</span>
                  </div>
                </div>
              </Link>

              {/* Item 3 */}
              <Link
                href={user ? "/c" : "/gc"}
                onMouseEnter={() => setHoveredSpotlight(2)}
                onMouseLeave={() => setHoveredSpotlight(null)}
                className={cn(
                  "flex flex-col transition-all duration-200",
                  hoveredSpotlight === null || hoveredSpotlight === 2 ? "opacity-100" : "opacity-60"
                )}
              >
                <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-black transition-all duration-300">
                  <Image
                    src="/assets/images/gpt-6.3.png"
                    alt="Introducing GPT-6.3 Astra"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 md:mt-4 flex flex-col gap-2.5 sm:gap-3">
                  <h3
                    className={cn(
                      "text-base sm:text-lg xl:text-xl font-medium leading-snug transition-colors",
                      hoveredSpotlight === null || hoveredSpotlight === 2 ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    Introducing GPT-6.3 Astra
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                    <span className="font-medium text-foreground shrink-0">
                      Product
                    </span>
                    <span>·</span>
                    <span className="whitespace-nowrap">Dec 11, 2026</span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* LATEST NEWS & UPDATES (2-column horizontal card layout) */}
        {/* ---------------------------------------------------------------- */}
        <section className="px-6 sm:px-8 max-w-[1500px] mx-auto">
          <div className="py-12 border-t border-border/80">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              Recent News
            </h2>
            <Link
              href="/company/blogs"
              className="group inline-flex items-center text-base font-semibold text-foreground tracking-tight"
            >
              <span>View more</span>
              <AnimatedArrow size={20} />
            </Link>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-8 sm:gap-y-10"
            onMouseLeave={() => setHoveredNews(null)}
          >
            {[
              {
                title:
                  "New benchmark records on SWE-bench and Olympiad mathematics",
                category: "Research",
                date: "Jul 15, 2026",
                seed: "New benchmark records on SWE-bench and Olympiad mathematics",
              },
              {
                title:
                  "Global partnership for frontier AI research infrastructure",
                category: "Company",
                date: "May 05, 2026",
                seed: "Global partnership for frontier AI research infrastructure",
              },
              {
                title:
                  "Frontier safety commitments and verifiable alignment benchmarks",
                category: "Foundation",
                date: "Jun 10, 2026",
                seed: "Frontier safety commitments and verifiable alignment benchmarks",
              },
              {
                title:
                  "Advancements in live audio synthesis and spatial perception",
                category: "Product",
                date: "Aug 20, 2026",
                seed: "Advancements in live audio synthesis and spatial perception",
              },
              {
                title: "Expanding developer grants for open frontier research",
                category: "Research",
                date: "Nov 30, 2026",
                seed: "Expanding developer grants for open frontier research",
              },
              {
                title:
                  "Enterprise privacy safeguards with zero unauthorized retention",
                category: "Company",
                date: "Sep 25, 2026",
                seed: "Enterprise privacy safeguards with zero unauthorized retention",
              },
            ].map((news, i) => (
              <Link
                key={i}
                href="/company/blogs"
                onMouseEnter={() => setHoveredNews(i)}
                onMouseLeave={() => setHoveredNews(null)}
                className={cn(
                  "group flex items-center gap-4 sm:gap-6 transition-all duration-200 cursor-pointer",
                  hoveredNews === null || hoveredNews === i ? "opacity-100" : "opacity-60"
                )}
              >
                {/* Visual Thumbnail: DiceBear glass avatar */}
                <div className="relative w-[30%] md:w-[36%] lg:w-[38%] xl:w-[40%] aspect-square rounded-sm overflow-hidden bg-muted shrink-0">
                  <img
                    src={glassAvatar(news.seed)}
                    alt={news.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-80"
                  />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <h3
                    className={cn(
                      "text-base sm:text-lg font-medium leading-snug tracking-tight text-foreground transition-colors",
                      hoveredNews === null || hoveredNews === i ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {news.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mt-2">
                    <span className="font-medium text-foreground">
                      {news.category}
                    </span>
                    <span>{news.date}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* FRONTIER RESEARCH SHOWCASE (3-column square cards)  */}
        {/* ---------------------------------------------------------------- */}
        <section className="px-6 sm:px-8 max-w-[1500px] mx-auto">
          <div className="py-12 border-t border-border/80">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              Latest Research
            </h2>
            <Link
              href="/research/overview"
              className="group inline-flex items-center text-base font-semibold text-foreground tracking-tight"
            >
              <span>View all</span>
              <AnimatedArrow size={20} />
            </Link>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8"
            onMouseLeave={() => setHoveredResearch(null)}
          >
            {[
              {
                title:
                  "The next generation model architecture and self-verifying chain",
                category: "Research",
                date: "Sep 08, 2026",
                seed: "The next generation model architecture and self-verifying chain",
              },
              {
                title:
                  "Unit Distance Problem & Discrete Mathematics Optimization",
                category: "Research",
                date: "Sep 06, 2026",
                seed: "Unit Distance Problem & Discrete Mathematics Optimization",
              },
              {
                title:
                  "Introducing CloseAI-rosalind for Molecular Biology & Therapeutic",
                category: "Publication",
                date: "Aug 01, 2026",
                seed: "Introducing CloseAI-rosalind for Molecular Biology & Therapeutic",
              },
            ].map((paper, i) => (
              <Link
                key={i}
                href="/research/overview"
                onMouseEnter={() => setHoveredResearch(i)}
                onMouseLeave={() => setHoveredResearch(null)}
                className={cn(
                  "group flex flex-col transition-all duration-200 cursor-pointer",
                  hoveredResearch === null || hoveredResearch === i ? "opacity-100" : "opacity-60"
                )}
              >
                {/* Visual Thumbnail: DiceBear glass avatar */}
                <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-muted">
                  <img
                    src={glassAvatar(paper.seed)}
                    alt={paper.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-80"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <h3
                    className={cn(
                      "text-base sm:text-lg font-medium leading-snug tracking-tight text-foreground transition-colors",
                      hoveredResearch === null || hoveredResearch === i ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {paper.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {paper.category}
                    </span>
                    <span>{paper.date}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* BUSINESS & ENTERPRISE PARTNERS (3-column square cards) */}
        {/* ---------------------------------------------------------------- */}
        <section className="px-6 sm:px-8 max-w-[1500px] mx-auto">
          <div className="py-12 border-t border-border/80">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              CloseAI for Business
            </h2>
            <Link
              href="/business/enterprise"
              className="group inline-flex items-center text-base font-semibold text-foreground tracking-tight"
            >
              <span>View all</span>
              <AnimatedArrow size={20} />
            </Link>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
            onMouseLeave={() => setHoveredBusiness(null)}
          >
            {[
              {
                title:
                  "Accelerating deep learning experimentation with closeAI infrastructure",
                category: "Startup",
                date: "Aug 10, 2026",
                seed: "Accelerating deep learning experimentation with closeAI infrastructure",
              },
              {
                title:
                  "Scaling private institutional financial analysis with frontier security",
                category: "Enterprise",
                date: "Aug 10, 2026",
                seed: "Scaling private institutional financial analysis with frontier security",
              },
              {
                title:
                  "Economic Research: Analyzing the Impact of AI on Financial Markets",
                category: "Case study",
                date: "Aug 10, 2026",
                seed: "Economic Research: Analyzing the Impact of AI on Financial Markets",
              },
            ].map((study, i) => (
              <Link
                key={i}
                href="/business/enterprise"
                onMouseEnter={() => setHoveredBusiness(i)}
                onMouseLeave={() => setHoveredBusiness(null)}
                className={cn(
                  "group flex flex-col transition-all duration-200 cursor-pointer",
                  hoveredBusiness === null || hoveredBusiness === i ? "opacity-100" : "opacity-60"
                )}
              >
                {/* Visual Thumbnail: DiceBear glass avatar */}
                <div className="relative w-full aspect-square rounded-sm overflow-hidden bg-muted">
                  <img
                    src={glassAvatar(study.seed)}
                    alt={study.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-80"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <p
                    className={cn(
                      "text-base sm:text-lg font-medium leading-snug tracking-tight text-foreground transition-colors",
                      hoveredBusiness === null || hoveredBusiness === i ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {study.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {study.category}
                    </span>
                    <span>{study.date}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* BOTTOM CALL TO ACTION BANNER */}
        {/* ---------------------------------------------------------------- */}
        <section className="px-6 sm:px-8 max-w-[1500px] mx-auto py-16">
          <div className="rounded-sm bg-card border border-border/80 dark:border-none p-16 sm:p-32 text-center flex flex-col items-center justify-center space-y-6">
            <h2 className="text-4xl xl:text-5xl font-semibold tracking-tight text-foreground">
              Start chatting with CloseAI
            </h2>
            {/* <p className="text-muted-foreground text-sm xl:text-xl max-w-md">
              Experience the frontier intelligence designed to think, create,
              and build alongside you.
            </p> */}
            <div className="pt-2">
              <Button
                asChild
                className="group rounded-full h-10 px-4 gap-0.5 text-base font-medium bg-foreground text-background hover:opacity-90 active:opacity-60 cursor-pointer"
              >
                <Link href={user ? "/c" : "/gc"} className="flex items-center">
                  <span>Chat now</span>
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
