"use client";

import { cloneElement, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type MouseEvent } from "react";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { X, type LucideIcon } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { AnimatedArrowUpRight } from "@/components/ui/animated";
import { useModalTheme } from "@/hooks/use-modal-theme";
import { settingsHashFor, type SettingsSection } from "@/lib/settings-hash";
import { cn } from "@/lib/utils";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type PrivacyResource = { label: string } & (
  | { href: string }
  | { settings: SettingsSection }
);

export interface PrivacyTopic {
  icon: LucideIcon;
  title: string;
  description: string;
  artwork: string;
  resources: PrivacyResource[];
  faqs?: { question: string; answer: string }[];
}

export function PrivacyResources({
  resources,
  isGuest,
}: {
  resources: PrivacyResource[];
  isGuest: boolean;
}) {
  return (
    <ul className="mt-3 rounded-2xl border border-border/80 dark:border-white/10 divide-y divide-border/80 dark:divide-white/10">
      {resources.map((resource) => {
        const content = (
          <>
            {resource.label}
            <AnimatedArrowUpRight size={20} className="text-muted-foreground group-hover:text-foreground transition-colors" />
          </>
        );

        return (
          <li key={resource.label} className="p-2">
            <Slot
              className={cn(
                "group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-base text-foreground hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
                "focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                isGuest
                  ? "dark:hover:bg-[#404040] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                  : "dark:hover:bg-[#202020] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]"
              )}
            >
              {"settings" in resource ? (
                <button
                  type="button"
                  aria-label={`${resource.label} (opens in a new tab)`}
                  onClick={() => {
                    const target = isGuest ? "/gc?auth=login" : `/c${settingsHashFor(resource.settings)}`;
                    window.open(target, "_blank", "noopener,noreferrer");
                  }}
                >
                  {content}
                </button>
              ) : (
                <Link href={resource.href} target="_blank" rel="noopener noreferrer">
                  {content}
                </Link>
              )}
            </Slot>
          </li>
        );
      })}
    </ul>
  );
}

export function PrivacyCenterModal({
  topic,
  children,
}: {
  topic: PrivacyTopic;
  children: ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;
}) {
  const [open, setOpen] = useState(false);
  const { isGuest } = useModalTheme(undefined, open);
  const Icon = topic.icon;
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const scrollEl = scrollRef.current;
    const contentEl = contentRef.current;
    if (!open || !scrollEl || !contentEl) return;

    const check = () => {
      // Match Settings' 1px tolerance for subpixel rounding.
      const overflow = contentEl.scrollHeight - scrollEl.clientHeight;
      setIsOverflowing(overflow > 1);
      setCanScrollUp(overflow > 1 && scrollEl.scrollTop > 1);
      setCanScrollDown(overflow > 1 && overflow - scrollEl.scrollTop > 1);
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(scrollEl);
    observer.observe(contentEl);
    scrollEl.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      scrollEl.removeEventListener("scroll", check);
    };
  }, [open]);

  const topMask = canScrollUp
    ? "transparent, #0003 0.75rem, black 1.5rem"
    : "black 0%";
  const bottomMask = canScrollDown
    ? "black calc(100% - 1.5rem), #0003 calc(100% - 0.75rem), transparent"
    : "black 100%";
  const scrollMask = isOverflowing
    ? `linear-gradient(to bottom, ${topMask}, ${bottomMask})`
    : undefined;

  return (
    <>
      {cloneElement(children, {
        onClick: (event: MouseEvent<HTMLElement>) => {
          children.props.onClick?.(event);
          setOpen(true);
        },
      })}
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        snapPoints={["auto"]}
        maxSnap={0.96}
        forceModal
        unpadded
        contentClassName="flex flex-col"
        className={cn(
          "bg-white border border-border/80 dark:border-none",
          isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]",
          "max-w-[480px] max-h-[min(96dvh,calc(100dvh-2rem))] dark:border-solid dark:border-white/[0.15]"
        )}
      >
        <div className="relative shrink-0 touch-none">
          <div className={cn("relative grid aspect-[15/7] w-full max-h-[35dvh] place-items-center text-white", topic.artwork)}>
            <svg aria-hidden="true" viewBox="0 0 480 224" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" fill="none" stroke="currentColor">
              <path
                strokeOpacity=".16"
                d="M16 0v224M61 0v224M106 0v224M151 0v224M196 0v224M241 0V67M241 157V224M286 0v224M331 0v224M376 0v224M421 0v224M466 0v224M0 22h480M0 67h480M0 112H196M286 112H480M0 157h480M0 202h480"
              />
              <path
                strokeWidth="3.5"
                strokeLinecap="round"
                d="M16 22h.1M61 22h.1M196 22h.1M241 22h.1M331 22h.1M16 67h.1M61 67h.1M196 67h.1M286 67h.1M376 67h.1M106 112h.1M151 112h.1M421 112h.1M466 112h.1M16 157h.1M151 157h.1M196 157h.1M286 157h.1M331 157h.1M421 157h.1M61 202h.1M376 202h.1M466 202h.1"
              />
            </svg>
            <Icon aria-hidden="true" className="relative w-10 h-10" />
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={cn(
              "absolute right-3 top-3 flex w-10 h-10 items-center justify-center text-foreground bg-transparent backdrop-blur-sm transition-colors cursor-pointer outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
              "focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
              isGuest
                ? "rounded-full hover:bg-secondary dark:hover:bg-[#404040] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                : "rounded-xl hover:bg-secondary dark:hover:bg-[#404040] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]"
            )}
            style={{ outline: "none" }}
            aria-label="Close"
          >
            <X className="w-5 h-5 shrink-0" />
          </button>
        </div>
        <div
          ref={scrollRef}
          className={cn(
            "min-h-0 scroll-py-6",
            isOverflowing
              ? "overflow-y-auto overscroll-contain"
              : "overflow-hidden touch-none"
          )}
          style={{ maskImage: scrollMask, WebkitMaskImage: scrollMask }}
        >
          <div ref={contentRef} className="px-5 pb-6 pt-5 sm:px-6">
            <h2 className="text-center text-xl sm:text-2xl font-bold tracking-tight text-foreground select-none">
              {topic.title}
            </h2>
            <p className="mt-1.5 text-center text-base text-muted-foreground">
              {topic.description}
            </p>
            {topic.faqs?.map((faq) => (
              <div key={faq.question} className="mt-5">
                <h3 className="text-sm font-semibold text-foreground select-none">{faq.question}</h3>
                <p className="mt-1.5 text-base text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
            <h3 className="mt-6 text-sm font-semibold text-foreground select-none">Helpful resources</h3>
            <PrivacyResources resources={topic.resources} isGuest={isGuest} />
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
