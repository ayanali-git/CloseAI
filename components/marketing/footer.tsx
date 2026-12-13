"use client";

import Link from "next/link";
import Image from "next/image";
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
import { useAuth } from "@/hooks/use-auth";

const socialArrow = <ArrowUpRightIcon size={24} stroke="none" />;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const footerPickerClass =
  "w-auto max-w-full justify-center md:min-w-[7rem] max-md:min-w-0 max-md:gap-1 max-md:px-2.5 max-[390px]:px-2 max-[360px]:px-1.5 max-md:[&>span]:truncate max-md:[&>span]:text-sm max-md:[&>svg]:w-4 max-md:[&>svg]:h-4";

const socialLinkClass =
  "inline-flex items-center justify-center shrink-0 w-10 h-10 text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground";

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
              <CloseAIIcon size={30} />
            </Link>
            <p className="mt-2">
              CloseAI © 2026. All rights reserved.
            </p>
            <p className="mt-2 flex items-center">
              <span className="mr-1">Built and Developed with</span>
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
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>GPT-6.3 Astra</span>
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
                    GPT-6.2 Astra
                   <AnimatedArrowUpRight size={15} />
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
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    GPT-6 Astra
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
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>CloseAI Business</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>CloseAI Education</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>CloseAI Enterprise</span>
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
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Resources
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Customer Stories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/business/enterprise"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Partner Network
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/contact"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Contact Sales</span>
                    <AnimatedArrowUpRight size={15} />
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
                <li>
                  <Link
                    href="/support/help"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    <span>Help Center</span>
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-medium text-muted-foreground tracking-tight">
                Terms & Policies
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/support/terms"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    href="/support/privacy"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Privacy Policy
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

        <div className="pt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-1 max-[360px]:gap-x-0.5 md:gap-x-4 text-base text-muted-foreground">
          <div className="min-w-0 max-w-full justify-self-start">
            <ThemeDropdownMenu className={footerPickerClass} />
          </div>
          <div className="flex items-center justify-center gap-x-1 max-[420px]:gap-x-0 sm:gap-x-4 max-[360px]:[&_svg]:w-4 max-[360px]:[&_svg]:h-4">
            <a
              href="https://www.linkedin.com/in/ayanali-in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className={socialLinkClass}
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
              className={socialLinkClass}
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
              className={socialLinkClass}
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
              className={socialLinkClass}
            >
              <LinktreeLogoIcon aria-hidden="true" size={20} className="block shrink-0" />
              {/* <span>Linktree</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
          </div>

          {/* Right: Language Switcher */}
          <div className="min-w-0 max-w-full justify-self-end">
            <LangDropdownMenu className={footerPickerClass} />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
