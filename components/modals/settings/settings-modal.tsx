"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  CreditCard,
  Lock,
  Settings2,
  Sparkles,
  User,
  UserCircle,
  X,
} from "lucide-react";
import { AnimatedSearchClose } from "@/components/ui/animated";
import { useInputScrollMask } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { LoginModal } from "@/components/modals/log-in-modal";
import { AccountPanel } from "@/components/modals/settings/account-panel";
import { DataPanel } from "@/components/modals/settings/data-panel";
import { GeneralPanel } from "@/components/modals/settings/general-panel";
import { NotificationsPanel } from "@/components/modals/settings/notifications-panel";
import { PasswordPanel } from "@/components/modals/settings/password-panel";
import { PersonalizationPanel } from "@/components/modals/settings/personalization-panel";
import { PlansPanel } from "@/components/modals/settings/plans-panel";
import { ProfilePanel } from "@/components/modals/settings/profile-panel";
import { useAuth } from "@/hooks/use-auth";
import { useModalTheme } from "@/hooks/use-modal-theme";
import {
  closeSettings,
  openSettings,
  parseSettingsHash,
  resolveVisibleSettingsSection,
  type SettingsSection,
} from "@/lib/settings-hash";
import {
  NativeDropdownMenu,
  type DropdownOption,
} from "@/components/ui/native-dropdown-menu";
import { cn } from "@/lib/utils";
import { NAV } from "@/lib/settings-panel";

const TITLES: Record<SettingsSection, string> = {
  general: "General",
  notifications: "Notifications",
  personalization: "Personalization",
  profile: "Profile",
  plans: "Plans",
  account: "Account",
  password: "Password",
  data: "Data",
};

export function SettingsModal({
  open,
  section,
}: {
  open: boolean;
  section: SettingsSection | "root";
}) {
  const { user, loading } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  // True once the section content has been scrolled away from the top.
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [isSearchTabFocused, setIsSearchTabFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const isSearchKeyboardNavRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [navEl, setNavEl] = useState<HTMLElement | null>(null);
  const [isNavOverflowing, setIsNavOverflowing] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const visibleNav = NAV.filter((item) => !item.auth || user);
  const { isGuest } = useModalTheme(undefined, open);

  // The search bar is only for signed-in users. `Boolean(user)` (instead of
  // `!isGuest`) means it never flashes on screen while auth is still loading.
  const showSearch = Boolean(user);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: searchScrollMaskClass,
    updateScrollMask: updateSearchScrollMask,
  } = useInputScrollMask(searchInputRef, [query, open, showSearch]);

  // Search works on every screen size for signed-in users (same header on
  // mobile and desktop). Guests never filter, even if a stale query exists.
  const normalizedQuery = showSearch ? query.trim().toLowerCase() : "";
  const username: string = user?.user_metadata?.username?.trim() ||
    user?.user_metadata?.user_name?.trim() || user?.email?.split("@")[0] || "user";
  const displayName: string = user?.user_metadata?.name?.trim() ||
    user?.user_metadata?.full_name?.trim() || user?.email?.split("@")[0] || "User";
  const showProfile = Boolean(user) && `profile ${displayName} @${username}`.toLowerCase().includes(normalizedQuery);
  const filteredNav = normalizedQuery
    ? visibleNav.filter((item) =>
        item.label.toLowerCase().includes(normalizedQuery)
      )
    : visibleNav;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1280);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Track Tab navigation vs mouse click for search bar focus ring
  useEffect(() => {
    if (!open) {
      setIsSearchTabFocused(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        isSearchKeyboardNavRef.current = true;
      }
    };
    const handleMouseDown = () => {
      isSearchKeyboardNavRef.current = false;
    };
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("mousedown", handleMouseDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("mousedown", handleMouseDown, true);
    };
  }, [open]);

  // Reset search whenever the modal closes or the search bar goes away
  // (e.g. the user signs out while the modal is open)
  useEffect(() => {
    if (!open || !showSearch) {
      setQuery("");
      setIsSearchTabFocused(false);
    }
  }, [open, showSearch]);

  const [lastSection, setLastSection] = useState<SettingsSection>("general");
  if (section !== "root" && section !== lastSection) {
    setLastSection(section);
  }

  const atRoot = section === "root";
  const active: SettingsSection =
    section !== "root" ? section : isMobile ? lastSection : "general";
  const showMobileNav = isMobile && atRoot;
  const navItem = NAV.find((item) => item.id === active);
  const needsAuth = Boolean(navItem?.auth) && !user && !loading;

  // Clear the search only after the list has finished sliding away, so the
  // items don't jump while the pane is still on screen.
  useEffect(() => {
    if (!isMobile || section === "root") return;
    const id = window.setTimeout(() => setQuery(""), 350);
    return () => window.clearTimeout(id);
  }, [isMobile, section]);

  // Switching to a different section starts at the top of its content.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setScrolled(false);
  }, [active]);

  // Swipe-to-go-back gesture on mobile (swipe from left to right)
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile || atRoot) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null)
      return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Decisive horizontal swipe from left to right navigates back to root
    if (deltaX > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      openSettings("root");
    }
  };

  // The title bar stays pinned; its bottom border only appears once content
  // has actually scrolled underneath it.
  const showHeaderBorder = isOverflowing && scrolled;

  useEffect(() => {
    const scrollEl = scrollRef.current;
    const contentEl = contentRef.current;
    if (!scrollEl || !contentEl) {
      setIsOverflowing(false);
      return;
    }

    const check = () => {
      // +1px tolerance for subpixel rounding so borderline-fit content
      // doesn't flicker into a scroll state it doesn't need.
      setIsOverflowing(contentEl.scrollHeight > scrollEl.clientHeight + 1);
    };

    check();

    const observer = new ResizeObserver(check);
    observer.observe(scrollEl);
    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [active, open, needsAuth]);

  useEffect(() => {
    if (!navEl) return;

    const check = () => {
      // +1px tolerance for subpixel rounding, same as the content area.
      setIsNavOverflowing(navEl.scrollHeight > navEl.clientHeight + 1);
      setNavScrolled(navEl.scrollTop > 0);
    };

    check();

    // Nav box changes with the sheet / keyboard / rotation; the items change
    // with the search filter, so watch both.
    const observer = new ResizeObserver(check);
    observer.observe(navEl);
    Array.from(navEl.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [navEl, filteredNav.length, showProfile, showMobileNav, isMobile]);

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={(next) => {
          if (!next) closeSettings();
        }}
        snapPoints={[0.92]}
        maxSnap={0.92}
        unpadded
        className={cn(
          isGuest
            ? "min-[1280px]:max-w-[900px] min-[1280px]:h-[min(500px,90vh)]"
            : "min-[1280px]:max-w-[800px] min-[1280px]:h-[min(500px,90vh)]",
          // Guest chat pages (/gc, /gc/[id]): same surface as the guest chat input
          isGuest &&
            "bg-white dark:bg-[#303030] border border-border/80 dark:border-none"
        )}
      >
        {/* Mobile: both panes are stacked and slide horizontally (like a native
            navigation stack). Desktop: normal side-by-side layout. */}
        <div className="relative flex h-full min-h-0 flex-col overflow-hidden min-[1280px]:flex-row min-[1280px]:overflow-visible">
          <aside
            className={cn(
              "absolute inset-0 flex flex-col border-border/80",
              "transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none",
              // Open a section -> list slides out to the left.
              // Back -> list slides in from the left.
              atRoot ? "translate-x-0 visible" : "-translate-x-full invisible",
              // Desktop: static sidebar, never animated or hidden
              "min-[1280px]:static min-[1280px]:inset-auto min-[1280px]:w-[220px] min-[1280px]:shrink-0",
              "min-[1280px]:translate-x-0 min-[1280px]:visible min-[1280px]:transition-none",
              "min-[1280px]:border-r dark:min-[1280px]:border-white/10"
            )}
          >
            {/* Same header on every screen size: close button top-left on desktop,
                plus clean "Settings" title on mobile and rounded search bar for signed-in users */}
            <div className={cn(
              "shrink-0 flex flex-col gap-3 px-3 pt-2 pb-3 min-[1280px]:pt-3 border-b transition-colors duration-200",
              isNavOverflowing && navScrolled ? "border-border/80 dark:border-white/10" : "border-transparent"
            )}>
              {/* Close button - only on desktop/large screens */}
              <button
                type="button"
                onClick={() => closeSettings()}
                className={cn(
                  "hidden min-[1280px]:flex w-10 h-10 rounded-xl items-center justify-center text-muted-foreground hover:text-foreground bg-muted hover:bg-secondary active:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                  isGuest
                    ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                    : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
                  "cursor-pointer transition-colors",
                  isGuest ? "dark:hover:bg-[#404040] dark:active:bg-[#404040]" : "dark:hover:bg-[#202020] dark:active:bg-[#202020]"
                )}
                aria-label="Close settings"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title on mobile root menu */}
              <div className="flex items-center min-[1280px]:hidden px-1 pt-0.5">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Settings
                </h2>
              </div>
              {showSearch ? (
                <div className="group relative">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Clear search"
                    disabled={!query}
                    onClick={() => setQuery("")}
                    className={cn(
                      "absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center transition-colors z-10",
                      query
                        ? "text-foreground cursor-pointer hover:opacity-90"
                        : "text-muted-foreground group-focus-within:text-foreground pointer-events-none"
                    )}
                  >
                    <AnimatedSearchClose
                      isOpen={Boolean(query.trim())}
                      size={20}
                    />
                  </button>
                  <label className="flex items-center w-full h-10 rounded-full bg-transparent border border-border/80 dark:border-white/10 pl-10 pr-4 transition-colors cursor-text">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onScroll={updateSearchScrollMask}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setSearchQuery("");
                        }
                      }}
                      placeholder="Search settings"
                      aria-label="Search settings"
                      // 16px on small screens so iOS Safari doesn't zoom the page on focus
                      className={cn(
                        "h-full w-full min-w-0 bg-transparent border-0 p-0 text-base min-[1280px]:text-base placeholder:text-foreground outline-none focus:outline-none",
                        searchScrollMaskClass
                      )}
                    />
                  </label>
                </div>
              ) : null}
            </div>

            <nav
              ref={setNavEl}
              onScroll={(event) => setNavScrolled(event.currentTarget.scrollTop > 0)}
              className={cn(
                // min-h-0 lets the list shrink to the sheet so overflow can be detected
                "flex-1 min-h-0 px-2 pt-1 pb-4",
                isNavOverflowing
                  ? "overflow-y-auto overscroll-contain"
                  : // Everything fits: no scrollbar, no touch drag, no rubber-band
                    "overflow-hidden touch-none"
              )}
            >
              {showProfile && (
                <div className="mb-3">
                  <h3 className="px-3 py-2 text-xs font-semibold text-muted-foreground">Profile</h3>
                  <button
                    type="button"
                    onClick={() => window.open(`/u/@${encodeURIComponent(username)}`, "_blank", "noopener,noreferrer")}
                    aria-label={`Open ${displayName}'s profile in a new tab`}
                    className={cn(
                      "group flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-3 text-left text-base text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground min-[1280px]:py-2",
                      isGuest ? "dark:hover:bg-[#404040] dark:active:bg-[#404040]" : "dark:hover:bg-[#202020] dark:active:bg-[#202020]"
                    )}
                  >
                    <Avatar className="h-5 w-5">
                      <AvatarImage src={user?.user_metadata?.avatar_url || user?.user_metadata?.picture} alt="" />
                      <AvatarFallback className="bg-secondary text-xs">{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 truncate">{displayName}</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </button>
                </div>
              )}
              {filteredNav.length > 0 && (
                <h3 className="px-3 py-2 text-xs font-semibold text-muted-foreground">Settings</h3>
              )}
              {filteredNav.map((item) => {
                const Icon = item.icon;
                const selected = !showMobileNav && active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    // The search is cleared by the effect above once the list
                    // has slid out of view, not here.
                    onClick={() => openSettings(item.id)}
                    className={cn(
                      "group relative w-full flex items-center gap-2 rounded-xl px-3 text-base text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                      isGuest
                        ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                        : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
                      "focus-visible:z-10 transition-colors",
                      isMobile ? "py-3" : "py-2",
                      selected
                        ? // Selected row: same lighter bg as the dropdown highlight
                          cn("bg-secondary text-foreground", isGuest ? "dark:bg-[#404040]" : "dark:bg-[#202020]")
                        : // Hover row: same lighter bg as the dropdown highlight
                          cn(
                            showMobileNav
                              ? "text-foreground hover:bg-secondary active:bg-secondary"
                              : "text-muted-foreground hover:bg-secondary",
                            isGuest ? "dark:hover:bg-[#404040] dark:active:bg-[#404040]" : "dark:hover:bg-[#202020] dark:active:bg-[#202020]"
                          )
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-5 h-5 shrink-0 transition-colors",
                        selected
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span
                      className=
                        "flex-1 transition-colors text-foreground"
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
              {normalizedQuery && !showProfile && filteredNav.length === 0 ? (
                <p className="px-3 py-2 text-sm text-muted-foreground">
                  No settings found
                </p>
              ) : null}
            </nav>
          </aside>

          <section
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={cn(
              "absolute inset-0 flex flex-col min-w-0 min-h-0",
              "transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none",
              // Open a section -> pane slides in from the right.
              // Back -> pane slides out to the right.
              atRoot ? "translate-x-full invisible" : "translate-x-0 visible",
              // Desktop: fills the space next to the sidebar, never animated
              "min-[1280px]:static min-[1280px]:inset-auto min-[1280px]:flex-1",
              "min-[1280px]:translate-x-0 min-[1280px]:visible min-[1280px]:transition-none"
            )}
          >
            <div
              className={cn(
                "shrink-0 flex items-center gap-2 px-4 min-[1280px]:px-6 pt-2 min-[1280px]:pt-4 pb-3 border-b transition-colors duration-200",
                showHeaderBorder
                  ? "border-border/80 dark:border-white/10"
                  : "border-transparent"
              )}
            >
              <h3 className="text-lg font-semibold tracking-tight text-foreground flex-1">
                {TITLES[active]}
              </h3>
            </div>
            <div
              ref={scrollRef}
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
              className={cn(
                "flex-1 min-h-0",
                isOverflowing
                  ? "overflow-y-auto overscroll-contain"
                  : "overflow-visible"
              )}
            >
              <div ref={contentRef}>
                <div className="px-4 min-[1280px]:px-6 pt-1 pb-[max(1.5rem,calc(1rem+env(safe-area-inset-bottom,0px)))] min-[1280px]:pb-6">
                  <SettingsSectionBody section={active} />
                </div>
              </div>
            </div>
          </section>
        </div>
      </BottomSheet>
    </>
  );
}

function SettingsSectionBody({ section }: { section: SettingsSection }) {
  switch (section) {
    case "general":
      return <GeneralPanel />;
    case "notifications":
      return <NotificationsPanel />;
    case "personalization":
      return <PersonalizationPanel />;
    case "profile":
      return <ProfilePanel />;
    case "plans":
      return <PlansPanel />;
    case "account":
      return <AccountPanel />;
    case "password":
      return <PasswordPanel />;
    case "data":
      return <DataPanel />;
    default:
      return <GeneralPanel />;
  }
}

export function SettingsRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border/80 dark:border-white/10 last:border-b-0">
      <div className="min-w-0 pr-3">
        <p className="text-base text-foreground leading-snug">{label}</p>
        {description ? (
          <p className="text-sm text-muted-foreground mt-0.5 leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { isGuest } = useModalTheme();

  return (
    <NativeDropdownMenu
      value={value}
      options={options}
      onChange={onChange}
      ariaLabel={ariaLabel}
      // Trigger hover (the "System v" button) uses the same dark hover bg as
      // the dropdown rows instead of the much darker bg-secondary.
      triggerClassName={isGuest ? "dark:hover:bg-[#404040] dark:active:bg-[#404040]" : "dark:hover:bg-[#202020] dark:active:bg-[#202020]"}
    />
  );
}

export function SettingsPanelSkeleton() {
  return (
    <div className="space-y-4 py-2">
      <div className="h-4 w-28 rounded-xl bg-secondary dark:bg-neutral-800/80 animate-pulse" />
      <div className="h-10 w-full rounded-xl bg-secondary dark:bg-neutral-800/80 animate-pulse" />
      <div className="h-10 w-full rounded-xl bg-secondary dark:bg-neutral-800/60 animate-pulse" />
      <div className="h-10 w-full rounded-xl bg-secondary dark:bg-neutral-800/50 animate-pulse" />
    </div>
  );
}

export function SettingsHost() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<SettingsSection | "root">("root");

  useEffect(() => {
    if (loading) return;

    const isSectionVisible = (s: SettingsSection) => {
      const navItem = NAV.find((item) => item.id === s);
      return !navItem?.auth || Boolean(user);
    };

    const sync = () => {
      const parsed = parseSettingsHash(window.location.hash);
      if (parsed === "profile") {
        setOpen(false);
        closeSettings();
        const rawUser =
          user?.user_metadata?.username ||
          user?.user_metadata?.user_name ||
          user?.email?.split("@")[0];
        const targetUrl = rawUser
          ? `/u/@${encodeURIComponent(rawUser.trim())}`
          : "/profile";
        router.push(targetUrl);
        return;
      }
      if (!parsed) {
        setOpen(false);
        return;
      }
      const resolved = resolveVisibleSettingsSection(parsed, isSectionVisible);
      if (!resolved) {
        setOpen(false);
        return;
      }
      setSection(resolved);
      setOpen(true);
    };

    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [user, loading, router]);

  return <SettingsModal open={open} section={section} />;
}
