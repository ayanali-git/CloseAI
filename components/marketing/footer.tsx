"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CloseAIIcon } from "@/components/brand/logo";
import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  LinktreeLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { Copy, Copyright } from "lucide-react";
import { AnimatedArrowUpRight } from "@/components/ui/animated";
import { LangDropdownMenu } from "@/components/ui/lang-dropdown-menu";
import { useAuth } from "@/hooks/use-auth";

const socialArrow = <ArrowUpRightIcon size={24} stroke="none" />;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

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
            "footer-group grid w-full grid-cols-[minmax(0,1fr)_fit-content(calc(50%_-_0.5rem))] gap-x-4 gap-y-8 border-t pt-10 pb-16 transition-colors duration-200 lg:grid-cols-4 lg:gap-x-8",
            showFooterBorder ? "border-t-border/80" : "border-t-transparent"
          )}
        >
          <div className="min-w-0 max-w-full space-y-8">
            <div className="space-y-3">
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
                    GPT-6.2 Astra
                  </Link>
                  <AnimatedArrowUpRight size={15} />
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

            <div className="space-y-3">
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
          </div>
          <div className="min-w-0 max-w-full space-y-8 lg:justify-self-center">
            <div className="space-y-3">
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
                More
              </h4>
              <ul className="space-y-2.5 text-base">
                <li>
                  <Link
                    href="/company/blogs"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Stories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/foundation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Academy
                    <AnimatedArrowUpRight size={15} />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/company/blogs"
                    className="inline-flex items-center gap-1 text-foreground transition-colors -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
                  >
                    Podcast
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-semibold text-muted-foreground uppercase tracking-wider">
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

        <div className="pt-8 grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] text-base text-muted-foreground">
          <div className="flex items-center justify-between lg:justify-start lg:gap-x-5">
            <a
              href="https://www.linkedin.com/in/ayanali-in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground transition-colors whitespace-nowrap -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <LinkedinLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              {/* <span>LinkedIn</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://github.com/ayanali-git"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground transition-colors whitespace-nowrap -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <GithubLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              {/* <span>GitHub</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://x.com/ayanali_x"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground transition-colors whitespace-nowrap -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <XLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              {/* <span>X</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://www.instagram.com/ayanali_ig/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground transition-colors whitespace-nowrap -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <InstagramLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              {/* <span>Instagram</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
            <a
              href="https://linktr.ee/ayanali_tree"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground transition-colors whitespace-nowrap -mx-1.5 px-1.5 py-0.5 rounded-full outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
            >
              <LinktreeLogoIcon aria-hidden="true" size={20} className="block text-muted-foreground hover:text-foreground" />
              {/* <span>Linktree</span> */}
              {/* <AnimatedArrowUpRight size={15} /> */}
            </a>
          </div>
          <div className="flex items-center justify-center gap-x-1 text-center">
            <Copyright className="w-5 h-5 mt-0.5" />
            <span className="text-base text-muted-foreground">
              2026 CloseAI. All rights reserved.
            </span>
          </div>

          {/* Right: Language Switcher */}
          <div className="justify-self-center lg:justify-self-end">
            <LangDropdownMenu />
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
