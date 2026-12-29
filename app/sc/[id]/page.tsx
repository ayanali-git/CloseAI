"use client";

import React, { useEffect, useLayoutEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/chat/sidebar";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { MessageList } from "@/components/chat/message-list";
import { getTargetElement, scrollToTocTarget } from "@/components/chat/toc-navigator";
import { LoginModal } from "@/components/modals/log-in-modal";
import { ChatInput, useComposerModel } from "@/components/chat/chat-input";
import { useAuth } from "@/hooks/use-auth";
import { isSettingsHash } from "@/lib/settings-hash";
import {
  SHARED_TITLE_WIDTH_CONFIG,
  normalizeChatTitle,
  readStoredChatTitleWidth,
  saveChatTitleWidth,
  updateStoredChatTitle,
} from "@/lib/chat-title-width";
import { chatService, Message } from "@/lib/chat-service";
import { supabase } from "@/lib/supabase";
import { CloseAIIcon } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  Loader,
  Plus,
  Upload,
  ArrowDown,
  PanelRight,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { OverflowMarquee } from "@/components/ui/animated";
import { cn } from "@/lib/utils";
import toast from "@/lib/toast";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function SharedHeaderTitleMarquee({
  title,
  isLoading = false,
  isError = false,
  chatId,
}: {
  title: string;
  isLoading?: boolean;
  isError?: boolean;
  chatId?: string;
}) {
  const initialChatIdRef = useRef(chatId);
  const [cachedTitleWidth, setCachedTitleWidth] = useState<{
    chatId: string;
    width: number;
  } | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!chatId || isError) {
      setCachedTitleWidth(null);
      return;
    }
    const storedWidth = readStoredChatTitleWidth(
      chatId,
      SHARED_TITLE_WIDTH_CONFIG
    );
    setCachedTitleWidth(storedWidth ? { chatId, width: storedWidth } : null);
  }, [chatId, isError]);

  const titleSkeletonWidth =
    chatId && cachedTitleWidth?.chatId === chatId
      ? `${cachedTitleWidth.width}px`
      : chatId === initialChatIdRef.current
      ? `var(${SHARED_TITLE_WIDTH_CONFIG.cssVar}, ${SHARED_TITLE_WIDTH_CONFIG.defaultWidth}px)`
      : `${SHARED_TITLE_WIDTH_CONFIG.defaultWidth}px`;

  const cacheTitleWidth = useCallback(
    (width: number) => {
      saveChatTitleWidth(chatId, width, title, SHARED_TITLE_WIDTH_CONFIG);
    },
    [chatId, title]
  );

  if (isError) return null;
  if (isLoading || !title) {
    return (
      <span
        aria-hidden="true"
        style={{ width: titleSkeletonWidth }}
        className="block h-5 min-w-0 max-w-full shrink animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60"
      />
    );
  }

  return (
    <OverflowMarquee
      text={title}
      className="min-w-0 text-base font-medium"
      textClassName="text-base font-medium text-foreground"
      onMeasure={cacheTitleWidth}
    />
  );
}

export default function PublicSharedChatPage() {
  const params = useParams();
  const router = useRouter();
  const rawChatId = params?.id as string;
  const chatId = rawChatId ? rawChatId.replace(/^[mr]_/, '') : '';
  const { user, token, loading, isSigningOut } = useAuth();
  const isGuest = !user;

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
  const [searchQuery, setSearchQuery] = useState("");

  const [chatTitle, setChatTitle] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [isSharing, setIsSharing] = useState(false);
  const handleShareClick = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Public link copied!");
    } catch {
      toast.error("Failed to copy public link");
    } finally {
      window.setTimeout(() => setIsSharing(false), 300);
    }
  };


  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalDescription, setLoginModalDescription] = useState<string | undefined>(undefined);

  const handleOpenLogin = (opts?: { description?: string; title?: string } | string) => {
    const desc = typeof opts === "string" ? opts : opts?.description;
    setLoginModalDescription(desc);
    setShowLoginModal(true);
  };

  // ChatInput states
  const [inputValue, setInputValue] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { pendingModel, thinkMode, composerProps, setThinkMode } = useComposerModel();

  const hasInitialHashRef = useRef(
    typeof window !== "undefined" &&
      Boolean(window.location.hash) &&
      !isSettingsHash(window.location.hash)
  );
  const isAutoScrollPinnedRef = useRef(!hasInitialHashRef.current);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || isLoading || isError || !messages.length) return;

    let frame = 0;
    let target: HTMLElement | null = null;
    const alignTarget = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (target && container.contains(target)) scrollToTocTarget(target, container);
      });
    };
    const followHash = () => {
      const hash = window.location.hash;
      target = hash.startsWith("#m-") ? getTargetElement(hash) : null;
      if (!target) return;
      isAutoScrollPinnedRef.current = false;
      alignTarget();
    };
    const stopFollowing = () => {
      cancelAnimationFrame(frame);
      target = null;
    };
    // Earlier attachments can change the prompt's position after the first render.
    const onLoad = (event: Event) => {
      if (target && event.target instanceof HTMLImageElement &&
          event.target.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) {
        alignTarget();
      }
    };

    followHash();
    window.addEventListener("hashchange", followHash);
    container.addEventListener("load", onLoad, true);
    container.addEventListener("wheel", stopFollowing);
    container.addEventListener("pointerdown", stopFollowing);
    window.addEventListener("keydown", stopFollowing);
    return () => {
      stopFollowing();
      window.removeEventListener("hashchange", followHash);
      container.removeEventListener("load", onLoad, true);
      container.removeEventListener("wheel", stopFollowing);
      container.removeEventListener("pointerdown", stopFollowing);
      window.removeEventListener("keydown", stopFollowing);
    };
  }, [isLoading, isError, messages]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } =
      scrollContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isAtBottom = distanceToBottom <= 25;
    isAutoScrollPinnedRef.current = isAtBottom;
    setShowScrollBottom((prev) => (prev !== !isAtBottom ? !isAtBottom : prev));
  };

  const dockRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  const [dockHeight, setDockHeight] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const scrollEl = scrollContainerRef.current;
    const contentEl = scrollContentRef.current;
    const dockEl = dockRef.current;
    if (!scrollEl || !contentEl) return;

    const check = () => {
      // Match PrivacyCenterModal's 1px tolerance for subpixel rounding.
      const overflow =
        Math.max(contentEl.scrollHeight, scrollEl.scrollHeight) -
        scrollEl.clientHeight;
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
      const nextDockHeight = dockEl
        ? Math.ceil(dockEl.getBoundingClientRect().height)
        : 0;
      setDockHeight((prev) => (prev === nextDockHeight ? prev : nextDockHeight));
      const contentLeft = Math.max(24, (scrollEl.clientWidth - 720) / 2);
      scrollEl.parentElement?.style.setProperty(
        "--header-pill-max-w",
        `${Math.max(0, Math.floor(contentLeft - 16))}px`
      );
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(scrollEl);
    observer.observe(contentEl);
    if (dockEl) observer.observe(dockEl);
    scrollEl.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      scrollEl.removeEventListener("scroll", check);
    };
  }, [isError, isLoading]);

  useEffect(() => {
    if (!dockRef.current) return;
    const ro = new ResizeObserver(() => handleScroll());
    ro.observe(dockRef.current);
    return () => ro.disconnect();
  }, []);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior,
      });
      if (behavior === "auto") {
        setShowScrollBottom(false);
        isAutoScrollPinnedRef.current = true;
      }
    }
  };

  const forceScrollToBottom = () => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTop =
      scrollContainerRef.current.scrollHeight;
    setShowScrollBottom(false);
    isAutoScrollPinnedRef.current = true;
  };

  const handleSend = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed && uploadedFiles.length === 0) return;

    if (chatId) {
      let fileData: any[] = [];
      if (uploadedFiles.length > 0) {
        setIsUploading(true);
        try {
          for (const file of uploadedFiles) {
            const formData = new FormData();
            formData.append("file", file);
            const uploadHeaders: Record<string, string> = {};
            let authToken = token;
            if (!authToken) {
              const { data: sessionData } = await supabase.auth.getSession();
              authToken = sessionData?.session?.access_token || null;
            }
            if (authToken) {
              uploadHeaders["Authorization"] = `Bearer ${authToken}`;
            }

            const uploadRes = await fetch("/api/upload", {
              method: "POST",
              headers: uploadHeaders,
              body: formData,
            });

            if (uploadRes.ok) {
              const result = await uploadRes.json();
              fileData.push(result.file);
            }
          }
        } catch (e) {
          console.error("Error uploading files:", e);
        } finally {
          setIsUploading(false);
        }
      }

      if (typeof window !== "undefined") {
        if (isGuest) {
          const guestChatId = crypto.randomUUID();
          sessionStorage.setItem(
            `guest_auto_send_${guestChatId}`,
            JSON.stringify({
              prompt: trimmed,
              ...pendingModel,
              think: thinkMode,
              files: fileData,
            })
          );
          router.push(`/gc/${guestChatId}`);
          return;
        } else {
          sessionStorage.setItem(
            `auto_send_${chatId}`,
            JSON.stringify({
              prompt: trimmed,
              ...pendingModel,
              think: thinkMode,
              files: fileData,
            })
          );
        }
      }
      if (thinkMode) {
        setThinkMode(false);
      }
      router.push(`/c/${chatId}`);
    } else {
      router.push(isGuest ? "/gc" : "/c");
    }
  };

  useEffect(() => {
    if (!chatId) return;

    const fetchSharedChat = async () => {
      setIsLoading(true);
      setIsError(false);
      try {
        let loadedMessages: Message[] = [];
        let loadedTitle = "";

        try {
          const details = await chatService.getChatDetails(supabase, chatId);
          if (details && details.messages && details.messages.length > 0) {
            loadedTitle = details.title;
            loadedMessages = details.messages;
          }
        } catch (e) {
          // Ignore RLS error for non-owner public shared users
        }

        if (loadedMessages.length === 0) {
          const res = await fetch(`/api/share/${chatId}`, { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            loadedTitle = data.chat?.title || "";
            loadedMessages = data.messages || [];
          }
        }

        if (loadedMessages.length === 0) {
          throw new Error("Chat not found");
        }

        setChatTitle(loadedTitle);
        setMessages(loadedMessages);
      } catch (err) {
        console.error("Error loading chat:", err);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedChat();
  }, [chatId]);

  useEffect(() => {
    if (!chatId) return;
    const key = `${SHARED_TITLE_WIDTH_CONFIG.titleStoragePrefix}${chatId}`;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || !event.newValue) return;
      const nextTitle = event.newValue.trim();
      if (!nextTitle) return;
      setChatTitle(nextTitle);
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, title: nextTitle } : c))
      );
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [chatId, setChats]);

  // Prefer the chat's saved/renamed title; fall back to the first user message
  const sidebarChatTitle = !isGuest
    ? chats.find((c) => c.id === chatId)?.title?.trim()
    : "";
  const firstUserMsg = messages.find((m) => m.role === "user")?.content?.trim();
  const displayTitle = normalizeChatTitle(
    sidebarChatTitle || chatTitle || firstUserMsg
  );
  const cleanTitle = displayTitle;

  const isResponseShare = rawChatId?.startsWith("r_");
  const isMessageShare = rawChatId?.startsWith("m_");
  const shareTypeLabel = isResponseShare
    ? "Shared Response"
    : isMessageShare
    ? "Shared Message"
    : "Shared Chat";

  useEffect(() => {
    if (isError) {
      document.title = "Conversation not found - CloseAI";
    } else if (cleanTitle) {
      document.title = `CloseAI \u007C ${shareTypeLabel}\u003A ${cleanTitle}`;
    } else {
      document.title = "CloseAI";
    }
    return () => {
      document.title = "CloseAI";
    };
  }, [cleanTitle, isError, shareTypeLabel]);

  // Keep scroll glued to bottom on iOS Safari virtual keyboard resize without jumping on zoom
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const onResize = () => {
      if (isAutoScrollPinnedRef.current) {
        forceScrollToBottom();
      }
    };
    window.visualViewport.addEventListener("resize", onResize);
    return () => window.visualViewport?.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <title>
        {isError
          ? "Conversation not found - CloseAI"
          : cleanTitle
          ? `CloseAI \u007C ${shareTypeLabel}\u003A ${cleanTitle}`
          : "CloseAI"}
      </title>

      {/* Sidebar */}
      <Sidebar
        user={user}
        chats={isGuest ? [] : chats}
        currentChatId={chatId}
        onChatSelect={(id) => router.push(`/c/${id}`)}
        onNewChat={() => {
          if (typeof window !== "undefined" && window.innerWidth < 1280) {
            setSidebarOpen(false);
          }
          router.push(isGuest ? "/gc" : "/c");
        }}
        onDeleteChat={(id) => {
          if (isGuest) return;
          deleteChat(id)
            .then(() => toast.success("Chat deleted"))
            .catch(() => toast.error("Failed to delete chat"));
          if (id === chatId) {
            router.replace("/c");
          }
        }}
        onToggleStar={async (id, starred) => {
          if (isGuest) return;
          if (starred) {
            await chatService.toggleChatArchive(supabase, id, false);
          }
          await chatService.toggleChatStar(supabase, id, starred);
          loadChats();
          toast.success(starred ? "Chat pinned" : "Chat unpinned");
        }}
        onToggleArchive={async (id, archived) => {
          if (isGuest) return;
          if (archived) {
            await chatService.toggleChatStar(supabase, id, false);
          }
          await chatService.toggleChatArchive(supabase, id, archived);
          await loadChats();
          toast.success(archived ? "Chat archived" : "Chat unarchived");
        }}
        onRenameChat={async (chat, title) => {
          if (isGuest) return;
          const prevTitle = chat.title;
          setChats((prev) =>
            prev.map((c) => (c.id === chat.id ? { ...c, title } : c))
          );
          if (chat.id === chatId) setChatTitle(title);
          try {
            await chatService.renameChat(supabase, chat.id, title);
            updateStoredChatTitle(chat.id, title);
            updateStoredChatTitle(chat.id, title, SHARED_TITLE_WIDTH_CONFIG);
            await loadChats();
            toast.success("Chat renamed");
          } catch {
            setChats((prev) =>
              prev.map((c) => (c.id === chat.id ? { ...c, title: prevTitle } : c))
            );
            if (chat.id === chatId) setChatTitle(prevTitle);
            toast.error("Failed to rename chat");
          }
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isOpen={sidebarOpen}
        onToggle={handleToggleSidebar}
        isLoading={isGuest ? loading : isChatsLoading || loading || isSigningOut}
        onOpenLoginModal={handleOpenLogin}
        onOpenWebSearchModal={() => handleOpenLogin({ description: "To continue with Web search" })}
        onOpenAdvancedFeaturesModal={handleOpenLogin}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden selection:bg-secondary selection:text-foreground">
        {/* Transparent Floating Header - Buttons float cleanly on top, matching c/[id] */}
        <header className="absolute top-0 left-0 right-0 z-30 h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 flex items-center justify-between gap-2 select-none pointer-events-none">
          <div className="xl:hidden flex items-center pointer-events-auto pl-3 sm:pl-0 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={handleToggleSidebar}
                  disabled={sidebarOpen}
                  className={cn(
                    "group h-10 w-10 rounded-full border border-border/80 text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0",
                    isGuest
                      ? "bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] dark:border-white/10"
                      : "bg-background hover:bg-secondary active:bg-secondary dark:border-none"
                  )}
                  aria-label="Open sidebar"
                >
                  <PanelRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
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

          <div className="flex-1 min-w-0 flex items-center justify-center xl:justify-start pointer-events-none">
            {!isError && (
              <div
                tabIndex={0}
                className={cn(
                  "group pointer-events-auto h-10 w-fit max-w-[min(100%,320px)] xl:max-w-[min(100%,var(--header-pill-max-w,calc((100%_-_668px)/2)))] min-w-0 shrink rounded-full px-4 border border-border/80 text-foreground flex items-center select-none outline-none focus:outline-none",
                  isGuest
                    ? "bg-white dark:bg-[#303030] dark:border-white/10"
                    : "bg-background dark:border-none"
                )}
              >
                <SharedHeaderTitleMarquee
                  title={displayTitle}
                  isLoading={isLoading}
                  isError={isError}
                  chatId={chatId}
                />
              </div>
            )}
          </div>

          <div className="flex items-center pointer-events-auto pr-3 sm:pr-1 shrink-0">
            {!isError && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Share"
                    disabled={isSharing}
                    onClick={handleShareClick}
                    className={cn(
                      "group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border/80 text-foreground transition-colors cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white enabled:hover:bg-secondary enabled:active:bg-secondary disabled:opacity-60 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:hover:bg-transparent",
                      isGuest
                        ? "bg-white dark:bg-[#303030] dark:border-white/10 dark:enabled:hover:bg-[#404040] dark:enabled:active:bg-[#404040] dark:disabled:hover:bg-transparent dark:focus-visible:ring-offset-[#303030]"
                        : "bg-background dark:border-none dark:focus-visible:ring-offset-[#101010]"
                    )}
                  >
                    {isSharing ? (
                      <Loader className="w-5 h-5 shrink-0 animate-spin text-muted-foreground group-hover:text-foreground" />
                    ) : (
                      <Upload className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" sideOffset={5} className="text-base">
                  Share
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </header>

        {/* Full-Height Scrollable Content Area */}
        <div
          ref={scrollContainerRef}
          data-chat-scroll="true"
          onScroll={handleScroll}
          className={cn(
            "flex-1 w-full overflow-x-hidden relative flex flex-col overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]",
            isOverflowing && "scroll-fade-y",
            canScrollUp && "scroll-fade-top",
            canScrollDown && "scroll-fade-bottom"
          )}
        >
          {/* Message Stream & Content */}
          <div
            ref={scrollContentRef}
            className="flex shrink-0 flex-col min-h-full pt-14"
          >
            {isError ? (
              <div className="flex-1 w-full flex flex-col items-center justify-center p-6 text-center space-y-4">
                <div className="space-y-1">
                  <p className="text-2xl font-semibold">Conversation not found</p>
                  <p className="text-base text-muted-foreground max-w-base">
                    This shared link may have been deleted or is unavailable.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    if (isGuest) {
                      router.push("/gc");
                    } else {
                      router.push("/c");
                    }
                  }}
                  className="rounded-full cursor-pointer select-none"
                >
                  New chat
                </Button>
              </div>
            ) : (
              <>
                {isLoading ? (
                  <div className="flex-1 w-full h-full flex flex-col items-center justify-center pb-16 text-muted-foreground">
                    <Loader className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="flex-1 pb-4 sm:pb-6">
                    <MessageList
                      messages={messages}
                      user={user}
                      chatId={chatId}
                      isGuest={isGuest}
                      isTyping={false}
                      pendingMessage={null}
                      isShared={true}
                    />
                  </div>
                )}

                {/* Bottom description scrolls with content and settles right above the chat input pill at max scroll */}
                {!isLoading && (
                  <div className="w-full max-w-3xl mx-auto px-6 pt-1 mt-auto text-center select-none shrink-0">
                    <p className="text-sm text-muted-foreground font-normal tracking-tight leading-tight">
                      CloseAI can make mistakes. Please double-check responses.
                    </p>
                  </div>
                )}

                {/* Reserve dock height inside the full-height scroll stream */}
                <div
                  aria-hidden="true"
                  className="shrink-0 mt-auto pointer-events-none"
                  style={{ height: dockHeight > 0 ? `${dockHeight}px` : undefined }}
                />
              </>
            )}
          </div>
        </div>

        {/* Floating Input Dock overlaid outside the scroll mask while preserving symmetrical top/bottom scrollbar masks */}
        {!isError && (
          <div
            ref={dockRef}
            className={cn(
              "pointer-events-none absolute bottom-0 left-0 z-20 pt-2.5 pb-[max(env(safe-area-inset-bottom,0px),0.75rem)]",
              canScrollDown &&
                "bg-gradient-to-t from-background via-background/80 to-transparent"
            )}
            style={{ right: scrollbarWidth > 0 ? `${scrollbarWidth}px` : 0 }}
          >
            <div className="pointer-events-auto">
              <ChatInput
                message={inputValue}
                onMessageChange={setInputValue}
                onSend={handleSend}
                uploadedFiles={uploadedFiles}
                onFilesChange={setUploadedFiles}
                isTyping={false}
                isUploading={isUploading}
                showDisclaimer={false}
                {...composerProps}
                isGuest={isGuest}
                onOpenLoginModal={handleOpenLogin}
                onOpenWebSearchModal={() => handleOpenLogin({ description: "To continue with Web search" })}
                onOpenAdvancedFeaturesModal={handleOpenLogin}
              >
                {/* Dynamic Floating Scroll-to-Bottom Button — stays right above input pill */}
                <AnimatePresence>
                  {showScrollBottom && (
                    <div className="absolute bottom-full mb-3 inset-x-0 flex justify-center pointer-events-none z-30">
                      <div className="pointer-events-auto">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={() => {
                                scrollToBottom();
                              }}
                              className={cn(
                                "group w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary flex items-center justify-center transition-all cursor-pointer",
                                isGuest
                                  ? "bg-white dark:bg-[#303030] dark:hover:bg-[#404040] border border-border/80 dark:border-white/10"
                                  : "bg-white dark:bg-[#101010] dark:hover:bg-[#202020] border border-border/80"
                              )}
                              aria-label="Scroll to bottom"
                            >
                              <ArrowDown className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent
                            side="top"
                            sideOffset={5}
                            className="text-base"
                          >
                            Scroll to bottom
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </ChatInput>
            </div>
          </div>
        )}
      </div>

      {/* Login Modal */}
      <LoginModal
        open={showLoginModal}
        onOpenChange={(open) => {
          setShowLoginModal(open);
          if (!open) {
            setLoginModalDescription(undefined);
          }
        }}
        description={loginModalDescription}
      />
    </div>
  );
}
