"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/chat/sidebar";
import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { ChatInput } from "@/components/chat/chat-input";
import { LoginModal } from "@/components/modals/log-in-modal";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";
import {
  AnimatedArrowUpRight,
} from "@/components/ui/animated";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { cn } from "@/lib/utils";
import { withCurrentHash } from "@/lib/settings-hash";
import toast from "@/lib/toast";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function GuestChatContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryPrompt =
    searchParams?.get("p")?.trim() ||
    searchParams?.get("q")?.trim() ||
    "";

  const {
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar: handleToggleSidebar,
    chats,
    setChats,
    isChatsLoading,
    loadChats,
    deleteChat,
  } = useSidebarContext();

  const [newChatKey, setNewChatKey] = useState(0);

  const handleNewChat = () => {
    setMessage("");
    setUploadedFiles([]);
    setNewChatKey((k) => k + 1);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  };
  const [isSidebarBtnHovered, setIsSidebarBtnHovered] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Gemini 3.8 flash");
  const [selectedModelTier, setSelectedModelTier] = useState(4);
  const [thinkMode, setThinkMode] = useState(false);
  const autoCreateTriggeredRef = useRef(false);

  // Modals
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalDescription, setLoginModalDescription] = useState<string | undefined>(undefined);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [isMobileScreen, setIsMobileScreen] = useState(false);
  const prevSidebarOpenForLoginRef = useRef<boolean | null>(null);

  useEffect(() => {
    setIsMobileScreen(window.innerWidth < 1280);
    const handleResize = () => setIsMobileScreen(window.innerWidth < 1280);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleOpenLogin = (opts?: { description?: string; title?: string } | string) => {
    const desc = typeof opts === "string" ? opts : opts?.description;
    setLoginModalDescription(desc);
    prevSidebarOpenForLoginRef.current = sidebarOpen;
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
    setShowLoginModal(true);
  };

  const photoInputRef = useRef<HTMLInputElement>(null);

  // If authenticated user lands on /gc, redirect to /c
  useEffect(() => {
    if (!loading && user) {
      router.replace(
        withCurrentHash(`/c${window.location.search}`)
      );
    }
  }, [user, loading, router]);

  // Clean up any temporary chat params since guest chat does not support temporary chat
  useEffect(() => {
    if (!searchParams) return;
    if (
      searchParams.has("tc") ||
      searchParams.has("temporary-chat") ||
      searchParams.has("personalized")
    ) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("tc");
      params.delete("temporary-chat");
      params.delete("personalized");
      const q = params.toString();
      router.replace(`/gc${q ? `?${q}` : ""}`, { scroll: false });
    }
  }, [searchParams, router]);

  // Handle URL query prompt auto-send: creates new guest chat session
  useEffect(() => {
    if (queryPrompt && !autoCreateTriggeredRef.current) {
      autoCreateTriggeredRef.current = true;
      handleStartGuestChat(queryPrompt, []);
    }
  }, [queryPrompt]);

  const handleStartGuestChat = (
    promptText: string,
    filesToSend: File[] = []
  ) => {
    if (!promptText.trim() && filesToSend.length === 0) return;
    const guestChatId = crypto.randomUUID();

    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        `guest_auto_send_${guestChatId}`,
        JSON.stringify({
          prompt: promptText,
          model: selectedModel,
          think: thinkMode,
          files: filesToSend.map((f: any) => ({
            name: f.name,
            size: f.size,
            type: f.type,
            url: f.url || "",
          })),
        })
      );
    }

    router.push(`/gc/${guestChatId}`);
  };

  const handleSend = (promptOverride?: string) => {
    const promptToSend = promptOverride ?? message;
    if (!promptToSend.trim() && uploadedFiles.length === 0) return;
    handleStartGuestChat(promptToSend, uploadedFiles);
    setMessage("");
    setUploadedFiles([]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      toast.error("Please select image files only");
      return;
    }
    setIsUploading(true);
    try {
      const uploaded: any[] = [];
      for (const file of imageFiles) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          const customFile = Object.assign(file, { url: data.url });
          uploaded.push(customFile);
        }
      }
      setUploadedFiles((prev) => [...prev, ...uploaded]);
    } catch (err) {
      console.error("Photo upload error:", err);
      toast.error("Failed to upload photo");
    } finally {
      setIsUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  useEffect(() => {
    document.title = "CloseAI";
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [scrollbarWidth, setScrollbarWidth] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const scrollEl = scrollRef.current;
    const contentEl = scrollContentRef.current;
    if (!scrollEl || !contentEl) return;

    const check = () => {
      // Match PrivacyCenterModal's 1px tolerance for subpixel rounding.
      const overflow = contentEl.scrollHeight - scrollEl.clientHeight;
      setIsOverflowing(overflow > 1);
      setCanScrollUp(overflow > 1 && scrollEl.scrollTop > 1);
      setCanScrollDown(overflow > 1 && overflow - scrollEl.scrollTop > 1);
      const nextScrollbarWidth = Math.max(
        0,
        scrollEl.offsetWidth - scrollEl.clientWidth
      );
      setScrollbarWidth((prev) =>
        prev === nextScrollbarWidth ? prev : nextScrollbarWidth
      );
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
  }, [loading, user]);

  const topMask = canScrollUp
    ? "transparent, #0003 0.75rem, black 1.5rem"
    : "black 0%";
  const bottomMask = canScrollDown
    ? "black calc(100% - 1.5rem), #0003 calc(100% - 0.75rem), transparent"
    : "black 100%";
  const scrollMask = isOverflowing
    ? `linear-gradient(to bottom, ${topMask}, ${bottomMask})`
    : undefined;

  if (!loading && user) {
    return (
      <div className="flex h-full w-full bg-background text-foreground overflow-hidden" />
    );
  }

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <title>CloseAI</title>
      {/* Sidebar (Guest mode) */}
      <Sidebar
        user={null}
        chats={[]}
        currentChatId={null}
        onChatSelect={() => {}}
        onNewChat={handleNewChat}
        onDeleteChat={() => {}}
        onToggleStar={() => {}}
        onToggleArchive={() => {}}
        searchQuery=""
        onSearchChange={() => {}}
        isOpen={sidebarOpen}
        onToggle={handleToggleSidebar}
        isLoading={false}
        onOpenLoginModal={handleOpenLogin}
        onOpenWebSearchModal={() => handleOpenLogin({ description: "To continue with Web search" })}
        onOpenAdvancedFeaturesModal={handleOpenLogin}
      />

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden selection:bg-secondary selection:text-foreground">
        {/* Transparent Floating Header with Unified 28px Alignment */}
        <header className="absolute top-0 left-0 right-0 z-30 h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 flex items-center justify-between select-none pointer-events-none bg-transparent">
          {/* Left area */}
          <div className="flex items-center pointer-events-auto pl-3 sm:pl-0">
            <div className="xl:hidden flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={sidebarOpen}
                    onClick={() => {
                      setIsSidebarBtnHovered(false);
                      handleToggleSidebar();
                    }}
                    className={cn(
                      "xl:hidden w-10 h-10 rounded-full text-muted-foreground hover:text-foreground border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none shrink-0",
                      user
                        ? "bg-background hover:bg-secondary active:bg-secondary"
                        : "bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]"
                    )}
                    aria-label="Open sidebar"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-6 h-6 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M11.666 12.669a.665.665 0 0 1 0 1.33H3.333a.665.665 0 0 1 0-1.33zM16.666 6.002a.665.665 0 0 1 0 1.33H3.333a.665.665 0 0 1 0-1.33z" />
                    </svg>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  align="start"
                  sideOffset={5}
                  className="text-base"
                >
                  Open sidebar
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Center Brand Text — properly centered on small screens */}
          <div className="xl:hidden absolute inset-0 pt-[env(safe-area-inset-top,0px)] flex items-center justify-center pointer-events-none">
            <span className="bg-background rounded-full h-10 px-4 flex items-center justify-center font-medium text-xl tracking-tight text-foreground select-none">
              <span className="leading-none -translate-y-px supports-[text-box:trim-both_cap_alphabetic]:translate-y-0 [text-box:trim-both_cap_alphabetic]">CloseAI</span>
            </span>
          </div>

            {/* CloseAI with ChevronDown and Popover — small screen devices only (xl:hidden) */}
            {/* <div className="xl:hidden group -ml-1">
              <Popover
                open={modelDropdownOpen}
                onOpenChange={setModelDropdownOpen}
              >
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="h-10 px-2 sm:px-4 flex items-center gap-2 rounded-xl hover:bg-secondary text-foreground text-2xl font-medium tracking-tight transition-colors cursor-pointer data-[state=open]:bg-secondary"
                  >
                    <span className="leading-none">CloseAI</span>
                    <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align={'start'}
                  sideOffset={isMobileScreen ? 6 : 5}
                  collisionPadding={isMobileScreen ? 16 : 8}
                  animate={false}
                  onOpenAutoFocus={(e) => e.preventDefault()}
                  className={cn(
                    "p-0 rounded-[25px] sm:rounded-3xl bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 overflow-hidden text-left z-50 transition-none animate-none duration-0 !transition-none !animate-none outline-none focus:outline-none focus:ring-0",
                    isMobileScreen ? "w-[calc(100vw-2rem)] max-w-[350px]" : "w-[350px]"
                  )}
                >
                  <div className="hidden xl:block h-32 w-full relative overflow-hidden bg-gradient-to-br from-[#9eb1ff] via-[#b6c7ff] to-[#cfe2fe]" />
                  </div>
                  <div className="p-4">
                    <h4 className="text-[15.5px] font-semibold text-foreground dark:text-white tracking-tight leading-snug">
                      Try advanced features for free
                    </h4>
                    <p className="text-[15px] text-muted-foreground mt-1.5 leading-relaxed">
                      Log in to get efficient responses, upload files, plus thinking capabilities, upload files, and more.
                    </p>
                    <div className="flex items-center gap-2 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setModelDropdownOpen(false);
                          handleOpenLogin();
                        }}
                        className="h-10 px-4 rounded-full bg-card hover:bg-secondary text-card-foreground border border-border/80 dark:border-white/10 dark:bg-[#303030] dark:hover:bg-[#404040] text-base font-normal transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background select-none"
                      >
                        Sign up for free
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setModelDropdownOpen(false);
                          handleOpenLogin();
                        }}
                        className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background select-none"
                      >
                        Log in
                      </button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div> */}

          {/* Right area */}
          <div className="flex items-center pointer-events-auto pr-3 sm:pr-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenLogin()}
                className="max-xl:hidden h-10 px-4 rounded-full bg-card hover:bg-secondary text-card-foreground border border-border/80 dark:border-white/10 dark:bg-[#303030] dark:hover:bg-[#404040] text-base font-normal transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background select-none shrink-0"
              >
                Sign up for free
              </button>

              <button
                type="button"
                onClick={() => handleOpenLogin()}
                className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-[15px] font-semibold transition-all cursor-pointer flex items-center justify-center text-center leading-none shrink-0 select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
              >
                Log in
              </button>
            </div>
          </div>
        </header>

        {/* Content Stream */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-gutter:stable]"
          style={{ maskImage: scrollMask, WebkitMaskImage: scrollMask }}
        >
          <div
            ref={scrollContentRef}
            className="min-h-full flex flex-col justify-center pt-10 pb-2"
          >
            <WelcomeScreen
              user={null}
              resetKey={newChatKey}
              maxWidthClass="max-w-[820px]"
              onPromptSelect={(prompt) => {
                handleStartGuestChat(prompt, []);
              }}
            >
              <div className="w-full flex flex-col items-center">
                <ChatInput
                  className="max-w-[820px]"
                  isWelcomeScreen={true}
                  message={message}
                  onMessageChange={setMessage}
                  onSend={handleSend}
                  uploadedFiles={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                  isTyping={false}
                  isUploading={isUploading}
                  selectedModel={selectedModel}
                  onModelChange={setSelectedModel}
                  selectedTier={selectedModelTier}
                  onTierChange={setSelectedModelTier}
                  thinkMode={thinkMode}
                  onThinkModeChange={setThinkMode}
                  isGuest={true}
                  isTemporary={false}
                  onOpenLoginModal={handleOpenLogin}
                  onOpenWebSearchModal={() => handleOpenLogin({ description: "To continue with Web search" })}
                  onOpenAdvancedFeaturesModal={handleOpenLogin}
                  centered={false}
                  showDisclaimer={false}
                />

                {/* Suggestion pill — only visible when input is empty */}
                <div className="w-full flex justify-center h-10 pt-10">
                  {message.trim().length === 0 && uploadedFiles.length === 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const prompt = "What can CloseAI do?";
                        setMessage(prompt);
                        setTimeout(() => {
                          handleStartGuestChat(prompt, []);
                        }, 150);
                      }}
                      className="h-10 px-4 rounded-full text-base transition-colors outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background border border-border/80 dark:border-white/10 select-none cursor-pointer bg-background hover:bg-secondary text-muted-foreground"
                    >
                      What can CloseAI do?
                    </button>
                  )}
                </div>
              </div>
            </WelcomeScreen>
          </div>
        </div>

        {/* Bottom Disclaimer for Empty State */}
        <div
          className="absolute bottom-0 left-0 pb-[max(env(safe-area-inset-bottom),0.75rem)] select-none pointer-events-none z-20 flex items-center justify-center text-center"
          style={{ right: scrollbarWidth > 0 ? `${scrollbarWidth}px` : 0 }}
        >
          <div className="w-full max-w-[820px] px-6 [container-type:inline-size]">
            <p className="pointer-events-auto text-xs text-muted-foreground font-normal tracking-tight leading-tight select-none [font-size:clamp(0.75rem,1.685cqi,0.875rem)]">
              CloseAI is AI. By using it, you agree to our{" "}
              <Link
                href="/policy/terms"
                className="text-foreground hover:opacity-90 transition-colors whitespace-nowrap"
              >
                <span>Terms of use</span>
              </Link>{" "}
              and{" "}
              <Link
                href="/policy/privacy"
                className="text-foreground hover:opacity-90 transition-colors whitespace-nowrap"
              >
                <span>Privacy policy</span>
              </Link>
              . Chats may be reviewed and used to improve AI models.{" "}
              <Link
                href="/support/help-center"
                className="text-foreground hover:opacity-90 transition-colors whitespace-nowrap"
              >
                <span>Learn more</span>
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Hidden Photo Picker */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handlePhotoSelect}
      />

      {/* Login Modal */}
      <LoginModal
        open={showLoginModal}
        onOpenChange={(open) => {
          setShowLoginModal(open);
          if (!open) {
            setLoginModalDescription(undefined);
            if (prevSidebarOpenForLoginRef.current === true) {
              requestAnimationFrame(() => {
                setSidebarOpen(true);
              });
            }
            prevSidebarOpenForLoginRef.current = null;
          }
        }}
        description={loginModalDescription}
      />
    </div>
  );
}

export default function GuestChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full bg-background text-foreground overflow-hidden" />
      }
    >
      <GuestChatContent />
    </Suspense>
  );
}
