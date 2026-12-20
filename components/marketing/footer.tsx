"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useBodyScrollLock, useMenuScroll } from "@/components/ui/bottom-sheet";
import { cn } from "@/lib/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CloseAIIcon } from "@/components/brand/logo";
import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  // InstagramLogoIcon,
  LinkedinLogoIcon,
  LinktreeLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { AnimatedArrowUpRight } from "@/components/ui/animated";
import { LangDropdownMenu } from "@/components/ui/lang-dropdown-menu";
import { ThemeDropdownMenu } from "@/components/ui/theme-dropdown-menu";
import {
  Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle,
} from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useModalTheme } from "@/hooks/use-modal-theme";
import {
  type CookiePreferences, getCookiePreference, hasCookieChoice, saveCookiePreferences,
} from "@/lib/user-preferences";

const socialArrow = <ArrowUpRightIcon size={24} stroke="none" />;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const cookieOptions = [
  ["functional", "Functional", "Remember layout preferences such as the sidebar position."],
  ["analytics", "Analytics", "Help us understand how visitors use CloseAI."],
  ["marketingMeasurement", "Marketing", "Measure how well our marketing campaigns work."],
  ["personalizedMarketing", "Personalized", "Tailor CloseAI marketing on other platforms."],
] as const;

function cookiePreferences(all?: boolean): CookiePreferences {
  return Object.fromEntries(
    cookieOptions.map(([key]) => [key, all ?? getCookiePreference(key)])
  ) as CookiePreferences;
}

const defaultCookiePreferences = cookiePreferences(true);

function CookieTextAction({
  children,
  onClick,
}: {
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative inline-flex items-center align-baseline whitespace-nowrap m-0 border-0 bg-transparent p-0 font-[inherit] text-[length:inherit] leading-none text-foreground hover:text-foreground/90 transition-all rounded-full outline-none focus:outline-none focus-visible:outline-none cursor-pointer focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:-inset-y-[3px] focus-visible:after:inset-x-0 focus-visible:after:rounded-full focus-visible:after:ring-1 focus-visible:after:ring-foreground"
    >
      {children}
    </button>
  );
}

const manageCookiesEvent = "closeai-manage-cookies";

export function openCookiePreferences() {
  window.dispatchEvent(new Event(manageCookiesEvent));
}

// Mount inside the portal so the page stays locked through Vaul's exit animation.
function CookieDrawerScrollArea({ children }: { children: React.ReactNode }) {
  useBodyScrollLock(true);
  const { scrollRef, contentRef, isOverflowing } = useMenuScroll();

  return (
    <div
      ref={scrollRef}
      className={cn(
        "w-full max-w-[1500px] mx-auto px-6 sm:px-8 max-h-[calc(90dvh-3rem)] overscroll-none",
        isOverflowing ? "overflow-x-hidden overflow-y-auto touch-pan-y" : "overflow-clip touch-none"
      )}
    >
      <div ref={contentRef}>{children}</div>
    </div>
  );
}

function CookieDrawer() {
  const router = useRouter();
  const isHomePage = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const { isGuest } = useModalTheme(undefined, open);
  const [draft, setDraft] = useState<CookiePreferences | null>(null);
  const [pending, setPending] = useState<CookiePreferences | null>(null);
  const managing = draft !== null;
  const preferencesToAccept = pending ?? defaultCookiePreferences;
  const allEnabled = cookieOptions.every(([key]) => preferencesToAccept[key]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setOpen(!hasCookieChoice());
  }, []);

  useEffect(() => {
    function manage() {
      triggerRef.current = document.activeElement as HTMLElement;
      setDraft(hasCookieChoice() ? cookiePreferences() : preferencesToAccept);
      setOpen(true);
    }
    window.addEventListener(manageCookiesEvent, manage);
    return () => window.removeEventListener(manageCookiesEvent, manage);
  }, [preferencesToAccept]);

  useEffect(() => {
    if (open && (managing || pending)) titleRef.current?.focus({ preventScroll: true });
  }, [managing, open, pending]);

  function save(preferences: CookiePreferences) {
    saveCookiePreferences(preferences);
    setOpen(false);
  }

  function savePreferences(preferences: CookiePreferences) {
    if (hasCookieChoice()) {
      save(preferences);
      return;
    }

    // First-time choices take effect only after confirmation on the banner.
    setPending(preferences);
    setDraft(null);
  }

  function cancel() {
    if (hasCookieChoice()) setOpen(false);
    else setDraft(null);
  }

  return (
    <>
      <div aria-hidden="true" className="cookie-drawer-underlay hidden">
        <div>
          <div className="absolute inset-x-0 top-0 h-[100lvh] bg-background/90 backdrop-blur-2xl [-webkit-backdrop-filter:var(--tw-backdrop-blur)]" />
        </div>
      </div>
      <Drawer
        direction="bottom"
        open={open}
        modal={false}
        shouldScaleBackground={false}
        noBodyStyles
        handleOnly
        repositionInputs={false}
        onOpenChange={(next) => { if (!next && draft) cancel(); }}
      >
        <DrawerContent
          data-cookie-drawer=""
          data-vaul-no-drag=""
          showOverlay={false}
          showHandle={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            setPending(null);
            triggerRef.current?.focus({ preventScroll: true });
          }}
          className={cn(
            "z-40 mt-0 select-none overflow-clip rounded-t-sm max-xl:rounded-none border-0 border-t border-border/80 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-foreground outline-none after:!hidden sm:pt-6 sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] bg-background/90 backdrop-blur-2xl [-webkit-backdrop-filter:var(--tw-backdrop-blur)]",
            !isHomePage && (isGuest ? "xl:dark:bg-[#303030]/90" : "xl:dark:bg-[#101010]/90"),
            isGuest && "dark:border-white/10"
          )}
        >
          <CookieDrawerScrollArea>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
              <DrawerHeader className="min-w-0 gap-1 p-0 text-left lg:flex-1">
                <DrawerTitle ref={titleRef} tabIndex={-1} className="text-base font-medium leading-7 tracking-tight outline-none">
                  {draft ? "Manage Cookies" : "We use cookies"}
                </DrawerTitle>
                <DrawerDescription className="overflow-visible text-sm leading-7 text-foreground/70">
                  {draft ? (
                    "Essential cookies keep you signed in and secure. They’re always on. Choose which other cookies to allow in this browser."
                  ) : (
                    <>
                      We use cookies to help this site function, understand service usage, and support marketing efforts. Visit{" "}
                      <CookieTextAction onClick={openCookiePreferences}>manage cookies</CookieTextAction>
                      {" "}to change preferences anytime. View our{" "}
                      <CookieTextAction onClick={() => router.push("/policy/cookies")}>cookie policy</CookieTextAction>
                      {" "}for more info.
                    </>
                  )}
                </DrawerDescription>
              </DrawerHeader>
              <DrawerFooter
                key={managing ? "preferences" : "consent"}
                className="mt-0 shrink-0 flex-col items-center gap-3 p-0 sm:flex-row sm:justify-end"
              >
                {draft ? (
                  <>
                    <button
                      type="button"
                      onClick={cancel}
                      className={cn(
                        "flex h-10 px-4 items-center justify-center rounded-full border border-border/80 dark:border-white/10 px-4 text-[15px] font-normal text-foreground transition-colors bg-white hover:bg-secondary cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-[#f3f3f3] max-sm:w-full",
                        isGuest
                          ? "dark:ring-offset-[#303030] dark:bg-[#303030] dark:hover:bg-[#404040]"
                          : "dark:ring-offset-[#101010] dark:bg-[#101010] dark:hover:bg-[#202020]"
                      )}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => savePreferences(draft)}
                      className={cn(
                        "h-10 px-4 rounded-full text-[15px] font-medium bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 transition-colors cursor-pointer inline-flex items-center justify-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-[#f3f3f3] select-none max-sm:w-full",
                        isGuest ? "dark:ring-offset-[#303030]" : "dark:ring-offset-[#101010]"
                      )}
                    >
                      Save preferences
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={openCookiePreferences}
                      className="inline-flex items-center justify-center text-[15px] hover:opacity-90 transition-all -mx-1.5 px-1.5 h-10 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                    >
                      Manage cookies
                    </button>
                    <button
                      type="button"
                      onClick={() => save(cookiePreferences(false))}
                      className={cn(
                        "flex h-10 px-4 items-center justify-center rounded-full border border-border/80 dark:border-white/10 px-4 text-[15px] font-normal text-foreground transition-colors bg-white hover:bg-secondary cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-[#f3f3f3] max-sm:w-full",
                        isGuest
                          ? "dark:ring-offset-[#303030] dark:bg-[#303030] dark:hover:bg-[#404040]"
                          : "dark:ring-offset-[#101010] dark:bg-[#101010] dark:hover:bg-[#202020]"
                      )}
                    >
                      Reject non-essential
                    </button>
                    <button
                      type="button"
                      onClick={() => save(preferencesToAccept)}
                      className={cn(
                        "h-10 px-4 rounded-full text-[15px] font-medium bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 transition-colors cursor-pointer inline-flex items-center justify-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-[#f3f3f3] select-none max-sm:w-full",
                        isGuest ? "dark:ring-offset-[#303030]" : "dark:ring-offset-[#101010]"
                      )}
                    >
                      {allEnabled ? "Accept all" : "Accept"}
                    </button>
                  </>
                )}
              </DrawerFooter>
            </div>
            {draft && (
              <div className="mt-3 divide-y divide-foreground/10">
                {cookieOptions.map(([key, label, description]) => (
                  <label key={key} className="flex cursor-pointer items-center justify-between gap-4 py-2 text-sm">
                    <span>
                      <span className="block font-medium">{label}</span>
                      <span className="text-foreground/70">{description}</span>
                    </span>
                    <Switch
                      aria-label={label}
                      checked={draft[key]}
                      onCheckedChange={(value) => setDraft({ ...draft, [key]: value })}
                    />
                  </label>
                ))}
              </div>
            )}
          </CookieDrawerScrollArea>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export function Footer() {
  const { user } = useAuth();
  const footerGridRef = useRef<HTMLDivElement>(null);
  const bottomBorderRef = useRef<HTMLDivElement>(null);
  const [showFooterBorder, setShowFooterBorder] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const update = () => {
      const bottomEl = bottomBorderRef.current;
      if (!bottomEl) return;
      const rect = bottomEl.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      const isBottomBorderVisible =
        rect.top < viewportHeight && rect.bottom > 56;
      setShowFooterBorder(!isBottomBorderVisible);
    };

    update();

    const intersectionObserver = new IntersectionObserver(update, {
      threshold: 0,
    });
    if (bottomBorderRef.current) {
      intersectionObserver.observe(bottomBorderRef.current);
    }

    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);
    if (footerGridRef.current) {
      resizeObserver.observe(footerGridRef.current);
    }

    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);

    return () => {
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", update);
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <footer className="w-full bg-background text-foreground pb-5 select-none">
      <div className="max-w-[1500px] mx-auto px-6 sm:px-8">
        <div
          ref={footerGridRef}
          className={cn(
            "footer-group grid w-full grid-cols-[minmax(0,1fr)_fit-content(calc(50%_-_0.5rem))] gap-x-8 lg:gap-x-10 gap-y-8 sm:gap-y-10 border-t pt-10 pb-16 transition-colors duration-200 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]",
            showFooterBorder ? "border-t-border/80" : "border-t-transparent"
          )}
        >
          <div className="col-span-full flex flex-col text-left text-sm text-muted-foreground lg:col-span-1">
            <Link
              href="/"
              aria-label="CloseAI"
              className="inline-flex self-start rounded-full text-foreground hover:opacity-90 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <CloseAIIcon size={50} />
            </Link>
            <p className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1 text-muted-foreground">
              <span>CloseAI © 2026</span>
              <span className="inline-flex items-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="relative inline-flex items-center -mx-1.5 px-1.5 py-0.5 rounded-full text-foreground hover:opacity-90 transition-all outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-y-0 focus-visible:after:left-1 focus-visible:after:right-0 focus-visible:after:rounded-full focus-visible:after:ring-1 focus-visible:after:ring-foreground"
                >
                  Manage Cookies
                </button>
                <span className="relative">.</span>
              </span>
            </p>
            <p className="mt-2 flex items-center">
              <span className="mr-1">Built with</span>
              <a
                href="https://openai.com/codex/"
                className="relative inline-flex items-center gap-1 -mx-1.5 px-1.5 py-0.5 rounded-full text-foreground hover:opacity-90 transition-all outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-y-0 focus-visible:after:left-1 focus-visible:after:right-0 focus-visible:after:rounded-full focus-visible:after:ring-1 focus-visible:after:ring-foreground"
              >
                <Image src="/codex.svg" alt="codex icon" width={15} height={15} className="shrink-0 dark:invert" />
                {/* <Image src="/openai.svg" alt="openai icon" width={15} height={15} className="shrink-0 dark:invert" /> */}
                Codex
              </a>
              <span className="relative">.</span>
            </p>
          </div>
          <div className="min-w-0 max-w-full space-y-8">
            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Research
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/research/overview"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Research Index
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Research Overview
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Economic Research
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Latest Advancements
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/research/overview"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Skydive</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>GPT-6.3 Astra</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    GPT-6.2 Astra
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    GPT-6.2 Sol
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    GPT-6.1 Terra
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    GPT-6 Astra
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="min-w-0 max-w-full space-y-8 lg:justify-self-center">
            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Products
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href={user ? "/c" : "/gc"}
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>CloseAI Chat</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product/features"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Codex
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product/features"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Dots
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                API Platform
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/product/api-docs"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Overview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product/api-docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Docs</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Safety
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/research/safety"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Security & Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/safety"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Trust & Transparency
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="min-w-0 max-w-full space-y-8 lg:justify-self-center">
            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Business
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Overview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Solutions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product/plans"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Plans
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/contact"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Contact Sales</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Customer Support
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Developers
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/product/api-docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>App SDKs</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/research/overview"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Open Models
                  </Link>
                </li>
                <li>
                  <Link
                    href="/product/api-docs"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Developer Forum</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="min-w-0 max-w-full space-y-8 lg:justify-self-end">
            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Company
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/company/about"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/careers"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Careers</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/contact"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/brand"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Brand</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Support
              </h4>
              <ul className="space-y-2.5 text-base">
                {[
                  { href: "/support/help-center", label: "Help Center" },
                  { href: "/support/privacy-center", label: "Privacy Center" },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                    >
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Terms & Policies
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/policy/terms"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policy/privacy"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policy/cookies"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div
          ref={bottomBorderRef}
          aria-hidden="true"
          className="w-full border-b border-border/80"
        />

        <div className="pt-8 grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-base text-muted-foreground">
          <div className="min-w-0 max-w-full justify-self-start">
            <ThemeDropdownMenu className="w-auto min-w-0 max-w-full justify-center md:min-w-[7rem] max-md:[&>span]:truncate" />
          </div>
          <div className="flex items-center justify-center gap-x-4 max-md:order-first max-md:col-span-full">
            <a
              href="https://www.linkedin.com/in/ayanali-in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex items-center justify-center shrink-0 w-10 h-10 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <LinkedinLogoIcon aria-hidden="true" size={20} className="block shrink-0" />
              {/* <span>LinkedIn</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://github.com/ayanali-git"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center justify-center shrink-0 w-10 h-10 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <GithubLogoIcon aria-hidden="true" size={20} className="block shrink-0" />
              {/* <span>GitHub</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://x.com/ayanali_x"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="inline-flex items-center justify-center shrink-0 w-10 h-10 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <XLogoIcon aria-hidden="true" size={20} className="block shrink-0" />
              {/* <span>X</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            {/* <a
              href="https://www.instagram.com/ayanali_ig/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <InstagramLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              <span>Instagram</span>
              <AnimatedArrowUpRight size={15} />
            </a> */}
            <a
              href="https://linktr.ee/ayanali_tree"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Linktree"
              className="inline-flex items-center justify-center shrink-0 w-10 h-10 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <LinktreeLogoIcon aria-hidden="true" size={20} className="block shrink-0" />
              {/* <span>Linktree</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
          </div>

          {/* Right: Language Switcher */}
          <div className="min-w-0 max-w-full justify-self-end">
            <LangDropdownMenu className="w-auto min-w-0 max-w-full justify-center md:min-w-[7rem] max-md:[&>span]:truncate" />
          </div>
        </div>
      </div>
      <CookieDrawer />
    </footer>
  );
}

export default Footer;
