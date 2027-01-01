"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X, Check } from "lucide-react";
import { AnimatedSearchClose } from "@/components/ui/animated";
import { useInputScrollMask } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { MonitorIcon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";

const themes = [
  { value: "light", label: "Light", description: "Light theme", Icon: SunIcon },
  { value: "system", label: "System", description: "System theme", Icon: MonitorIcon },
  { value: "dark", label: "Dark", description: "Dark theme", Icon: MoonIcon },
];

// Global scroll-lock helper matching marketing header & bottom-sheet
let scrollLockCount = 0;
let originalBodyOverflow = "";
let originalHtmlOverflow = "";
let originalBodyPaddingRight = "";

function lockBodyScroll() {
  if (typeof window === "undefined") return;
  if (scrollLockCount === 0) {
    const sbWidth = window.innerWidth - document.documentElement.clientWidth;
    originalBodyOverflow = document.body.style.overflow;
    originalHtmlOverflow = document.documentElement.style.overflow;
    originalBodyPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.classList.add("modal-open-no-scroll");
    if (sbWidth > 0) {
      document.body.style.paddingRight = `${sbWidth}px`;
      document.documentElement.style.setProperty(
        "--scrollbar-compensation",
        `${sbWidth}px`
      );
    }
  }
  scrollLockCount++;
}

function unlockBodyScroll() {
  if (typeof window === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow =
      originalBodyOverflow === "hidden" ? "" : originalBodyOverflow;
    document.documentElement.style.overflow =
      originalHtmlOverflow === "hidden" ? "" : originalHtmlOverflow;
    document.body.classList.remove("modal-open-no-scroll");
    document.body.style.paddingRight = originalBodyPaddingRight;
    document.documentElement.style.removeProperty("--scrollbar-compensation");
  }
}

export function ThemeDropdownMenu({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const { user, loading } = useAuth();
  const isGuest = !loading && !user;
  const [isOpen, setIsOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: searchScrollMaskClass,
    updateScrollMask: updateSearchScrollMask,
  } = useInputScrollMask(searchInputRef, [search, isOpen]);
  const [isListScrolled, setIsListScrolled] = React.useState(false);
  const selected = themes.find(({ value }) => mounted && value === theme) ?? themes[1];
  const ActiveIcon = selected.Icon;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [unfilteredHeight, setUnfilteredHeight] = React.useState<number>();
  const [triggerRect, setTriggerRect] = React.useState<DOMRect | null>(null);

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    if (nextOpen && triggerRef.current) {
      setTriggerRect(triggerRef.current.getBoundingClientRect());
    }
    setIsOpen(nextOpen);
    if (!nextOpen) {
      setSearch("");
      setIsListScrolled(false);
    }
  }, []);

  React.useEffect(() => setMounted(true), []);

  // Lock scroll and prevent content shift when open
  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    lockBodyScroll();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleOpenChange(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleOpenChange]);

  const query = search.trim().toLowerCase();
  const filteredOptions = themes.filter((item) =>
    [item.value, item.label, item.description].some((s) => s.toLowerCase().includes(query))
  );

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => handleOpenChange(true)}
      className={cn(
        "group flex items-center text-base gap-2 px-4 h-10 rounded-full select-none",
        "bg-background text-foreground",
        "whitespace-nowrap cursor-pointer border border-border/80 dark:border-white/10 hover:bg-secondary",
        "focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors",
        isOpen && "opacity-0 invisible pointer-events-none",
        className
      )}
      aria-label={`Select theme: ${selected.label}`}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
    >
      <ActiveIcon aria-hidden="true" className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
      <span className="font-medium text-foreground text-base">
        {selected.label}
      </span>
    </button>
  );

  return (
    <>
      {trigger}

      {mounted &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] select-none">
            <div
              className="fixed inset-0 bg-background/80 cursor-default"
              onClick={() => handleOpenChange(false)}
            />

            {/* Bottom-anchored Container overlapping the trigger button */}
            {(() => {
              const UPPER_GAP = 5;
              const MIDDLE_GAP = 5;
              const SEARCHBAR_HEIGHT = 50;
              const bottomOffset = triggerRect
                ? Math.max(20, Math.round(window.innerHeight - triggerRect.bottom - (SEARCHBAR_HEIGHT - triggerRect.height) / 2))
                : 20;
              const maxTopBoxHeight = typeof window !== "undefined"
                ? Math.max(200, window.innerHeight - bottomOffset - SEARCHBAR_HEIGHT - MIDDLE_GAP - UPPER_GAP)
                : 600;

              return (
                <div
                  className="fixed inset-x-0 z-[100] pointer-events-none"
                  style={{
                    bottom: `${bottomOffset}px`,
                    paddingRight: "var(--scrollbar-compensation, 0px)",
                  }}
                >
                  <div className="max-w-[1500px] mx-auto px-6 sm:px-8 flex justify-center md:justify-start">
                    <div
                      className="w-full max-w-[348px] flex flex-col pointer-events-auto"
                      style={{ gap: `${MIDDLE_GAP}px` }}
                      role="dialog"
                      aria-modal="true"
                      aria-label="Select theme"
                    >
                      {/* Top Box: Theme List Card */}
                      <div
                        ref={panelRef}
                        className={cn(
                          "flex flex-col rounded-3xl overflow-hidden",
                          "bg-white border border-border/80 dark:border-none",
                          isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
                        )}
                        style={{
                          height: query ? unfilteredHeight : undefined,
                          maxHeight: `${maxTopBoxHeight}px`,
                        }}
                      >
                        {/* Header */}
                        <div
                          className={cn(
                            "flex items-center justify-between px-5 py-4 border-b shrink-0 transition-colors duration-200",
                            isListScrolled
                              ? "border-border/80 dark:border-white/10"
                              : "border-transparent"
                          )}
                        >
                          <h2 className="text-xl font-semibold text-foreground">
                            Select theme
                          </h2>
                    <button
                      type="button"
                      onClick={() => handleOpenChange(false)}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors",
                        "text-muted-foreground hover:text-foreground hover:bg-secondary",
                        "focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isGuest ? "dark:hover:bg-[#404040]" : "dark:hover:bg-[#202020]"
                      )}
                      aria-label="Close theme selector"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Dynamic Content */}
                  {filteredOptions.length === 0 ? (
                    <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center p-4 text-center select-none">
                      <p className="text-base font-medium text-foreground">
                        No themes found
                      </p>
                    </div>
                  ) : (
                    <div
                      onScroll={(e) => {
                        const isScrolled = e.currentTarget.scrollTop > 0;
                        if (isListScrolled !== isScrolled) {
                          setIsListScrolled(isScrolled);
                        }
                      }}
                      className="flex-1 min-h-0 h-full overflow-y-auto px-1.5 py-1.5 scrollbar-thin"
                    >
                      <div className="space-y-0.5">
                        {filteredOptions.map((item) => {
                          const isSelected = selected.value === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => {
                                setTheme(item.value);
                                handleOpenChange(false);
                              }}
                              className={cn("w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-muted-foreground hover:text-foreground hover:bg-secondary focus:bg-secondary focus:text-foreground cursor-pointer transition-colors outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0",
                              isGuest ? "dark:hover:bg-[#404040] dark:focus:bg-[#404040]" : "dark:hover:bg-[#202020] dark:focus:bg-[#202020]"
                              )}
                            >
                              <item.Icon aria-hidden="true" className="mr-3 h-5 w-5 shrink-0" />
                              <div className="flex flex-1 flex-col min-w-0 pr-3">
                                <span className="text-base font-medium leading-snug truncate text-foreground">
                                  {item.label}
                                </span>
                                <span className="text-sm text-muted-foreground leading-snug truncate">
                                  {item.description}
                                </span>
                              </div>

                              {isSelected && (
                                <div className="p-2 rounded-full bg-foreground flex items-center justify-center shrink-0">
                                  <Check className="w-5 h-5 text-background" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Box: Search Bar with animated search/close button and tab-only focus line */}
                <div className="group relative w-full shrink-0">
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={!search}
                    onClick={() => {
                      setSearch("");
                      setIsListScrolled(false);
                    }}
                    className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center transition-colors z-10",
                      search
                        ? "text-foreground cursor-pointer hover:opacity-90"
                        : "text-muted-foreground group-focus-within:text-foreground pointer-events-none"
                    )}
                    aria-label={search ? "Clear search" : "Search themes"}
                  >
                    <AnimatedSearchClose
                      isOpen={Boolean(search.trim())}
                      size={20}
                    />
                  </button>
                  <label className="flex items-center w-full h-10 rounded-full pl-12 pr-4 bg-background border border-border/80 transition-colors cursor-text">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={search}
                      onChange={(e) => {
                        if (!query && panelRef.current) {
                          setUnfilteredHeight(panelRef.current.getBoundingClientRect().height);
                        }
                        setSearch(e.target.value);
                        setIsListScrolled(false);
                      }}
                      onScroll={updateSearchScrollMask}
                      onKeyDown={(e) => {
                        if (e.key === "Escape" && search) {
                          e.stopPropagation();
                          setSearch("");
                          setIsListScrolled(false);
                        }
                      }}
                      placeholder="Search themes"
                      aria-label="Search themes"
                      className={cn(
                        "h-full w-full min-w-0 bg-transparent border-0 p-0 text-base placeholder:text-foreground outline-none focus:outline-none",
                        searchScrollMaskClass
                      )}
                    />
                  </label>
                </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>,
          document.body
        )}
    </>
  );
}
