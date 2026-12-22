"use client";

import { useRef, useState, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { X, type LucideIcon } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useBodyScrollLock, useMenuScroll } from "@/components/ui/bottom-sheet";
import { AnimatedArrowUpRight } from "@/components/ui/animated";
import { useModalTheme } from "@/hooks/use-modal-theme";
import { settingsHashFor, type SettingsSection } from "@/lib/settings-hash";
import { cn } from "@/lib/utils";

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

function PrivacyScrollArea({ children }: { children: ReactNode }) {
  const { scrollRef, contentRef, canScrollUp, canScrollDown } = useMenuScroll();

  return (
    <div
      ref={scrollRef}
      className={cn(
        "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-6",
        (canScrollUp || canScrollDown) && "scroll-fade-y",
        canScrollUp && "scroll-fade-top",
        canScrollDown && "scroll-fade-bottom"
      )}
    >
      <div ref={contentRef} className="px-5 pb-6 pt-5 sm:px-6">
        {children}
      </div>
    </div>
  );
}

export function PrivacyCenterModal({
  topic,
  children,
}: {
  topic: PrivacyTopic;
  children: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const { isGuest } = useModalTheme(undefined, open);
  useBodyScrollLock(open);
  const Icon = topic.icon;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        {/* Radix's Overlay would add a second scrollbar offset to the header's scroll lock. */}
        <div aria-hidden="true" className="pointer-events-auto fixed inset-0 z-[100] bg-background/80 cursor-default" />
        <Dialog.Content
          ref={dialogRef}
          tabIndex={-1}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            dialogRef.current?.focus({ preventScroll: true });
          }}
          className={cn(
            "fixed left-1/2 top-[50dvh] z-[100] flex w-[calc(100%-2rem)] max-w-[480px] max-h-[min(96dvh,calc(100dvh-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl outline-none",
            "bg-white border border-border/80 dark:border-none",
            isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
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
                "absolute right-3 top-3 flex w-10 h-10 items-center justify-center text-foreground bg-transparent hover:bg-white/10 focus:bg-white/10 active:bg-white/10 backdrop-blur-sm transition-colors cursor-pointer outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
                "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0",
                isGuest ? "rounded-full" : "rounded-xl"
              )}
              style={{ outline: "none" }}
              aria-label="Close"
            >
              <X className="w-5 h-5 shrink-0" />
            </button>
          </div>
          <PrivacyScrollArea>
            <Dialog.Title className="text-center text-xl sm:text-2xl font-bold tracking-tight text-foreground select-none">
              {topic.title}
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-center text-base text-muted-foreground">
              {topic.description}
            </Dialog.Description>
            {topic.faqs?.map((faq) => (
              <div key={faq.question} className="mt-5">
                <h3 className="text-sm font-semibold text-foreground select-none">{faq.question}</h3>
                <p className="mt-1.5 text-base text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
            <h3 className="mt-6 text-sm font-semibold text-foreground select-none">Helpful resources</h3>
            <PrivacyResources resources={topic.resources} isGuest={isGuest} />
          </PrivacyScrollArea>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
