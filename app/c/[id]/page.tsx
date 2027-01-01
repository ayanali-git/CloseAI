"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { chatService, Chat, Message } from "@/lib/chat-service";
import { Sidebar } from "@/components/chat/sidebar";
import { MessageList } from "@/components/chat/message-list";
import { ChatInput, useComposerModel } from "@/components/chat/chat-input";
import {
  TocNavigator,
  getTargetElement,
  scrollToTocTarget,
} from "@/components/chat/toc-navigator";
import { FilesDrawer, FilePreviewViewer } from "@/components/chat/drawer";
import {
  ChevronDown,
  Share2,
  MoreHorizontal,
  Folder,
  Pin,
  PinOff,
  Archive,
  ArchiveX,
  Trash2,
  Loader,
  Upload,
  ArrowDown,
  PanelRight,
  SquarePen,
  X,
  Download,
  ExternalLink,
  Bookmark,
  Pencil,
  Copy,
  Folders,
  FolderOpen,
} from "lucide-react";
import { getFileUrl, isImageFile } from "@/lib/file-utils";
import { CloseAIIcon } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useInputScrollMask } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useSidebarContext,
  getGlobalPendingPreview,
} from "@/components/chat/sidebar-context";
import { cn } from "@/lib/utils";
import { OverflowMarquee } from "@/components/ui/animated";
import { withChatPreferences } from "@/lib/user-preferences";
import { isSettingsHash, withCurrentHash } from "@/lib/settings-hash";
import toast from "@/lib/toast";
import { DeleteModal } from "@/components/modals/delete-chat-modal";
import { copyChatLink } from "@/components/modals/share-chat-modal";
import { SaveChatModal } from "@/components/modals/save-chat-modal";
import {
  isTemporaryChat,
  isTemporaryChatParam,
  addTemporaryChat,
  removeTemporaryChat,
} from "@/lib/temporary-chat";
import {
  CHAT_TITLE_WIDTH_CSS_VAR,
  DEFAULT_CHAT_TITLE_WIDTH,
  MAX_CHAT_TITLE_WIDTH,
  SHARED_TITLE_WIDTH_CONFIG,
  normalizeChatTitle,
  readStoredChatTitleWidth,
  saveChatTitleWidth,
  updateStoredChatTitle,
} from "@/lib/chat-title";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function ActiveChatPage() {
  const { user, token, loading, isSigningOut } = useAuth();
  const isGuest = false;
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const chatId = params.id as string;

  const [isTemporary, setIsTemporary] = useState<boolean>(() => {
    return isTemporaryChatParam(searchParams) || isTemporaryChat(chatId);
  });
  const [showSaveChatModal, setShowSaveChatModal] = useState(false);

  const showHeaderButtons = !isSigningOut && !loading && !!user;

  useEffect(() => {
    const isTemp = isTemporaryChatParam(searchParams) || isTemporaryChat(chatId);
    setIsTemporary(isTemp);
    if (isTemp && chatId) {
      addTemporaryChat(chatId);
    }
  }, [chatId, searchParams]);

  const handleSaveChat = async () => {
    if (!chatId) return;
    try {
      removeTemporaryChat(chatId);
      setIsTemporary(false);
      router.replace(`/c/${chatId}`);
      await loadChats();
      toast.success("Chat saved to history");
    } catch (e) {
      console.error("Error saving chat:", e);
      toast.error("Failed to save chat");
    }
  };

  const {
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar: handleToggleSidebar,
    chats,
    setChats,
    isChatsLoading,
    loadChats,
    deleteChat,
    pendingPreviewFile,
    setPendingPreviewFile,
    dockWidth,
  } = useSidebarContext();

  useEffect(() => {
    router.prefetch("/c");
  }, [router]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const { selectedModel, restoreModel, thinkMode, setThinkMode, composerProps } = useComposerModel();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const handleShareClick = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      await copyChatLink(chatId);
    } finally {
      window.setTimeout(() => setIsSharing(false), 300);
    }
  };


  const [isSidebarBtnHovered, setIsSidebarBtnHovered] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(true);
  const [pendingMessage, setPendingMessage] = useState<{
    content: string;
    files: any[];
    isThinkMode?: boolean;
  } | null>(null);
  const [currentChatTitle, setCurrentChatTitle] = useState("");
  const initialChatIdRef = useRef(chatId);
  const [cachedTitleWidth, setCachedTitleWidth] = useState<{
    chatId: string;
    width: number;
  } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const storedWidth = readStoredChatTitleWidth(chatId);
    setCachedTitleWidth(storedWidth ? { chatId, width: storedWidth } : null);
  }, [chatId]);
  const titleSkeletonWidth =
    cachedTitleWidth?.chatId === chatId
      ? `${cachedTitleWidth.width}px`
      : chatId === initialChatIdRef.current
      ? `var(${CHAT_TITLE_WIDTH_CSS_VAR}, ${DEFAULT_CHAT_TITLE_WIDTH}px)`
      : `${DEFAULT_CHAT_TITLE_WIDTH}px`;
  const [headerRenameDraft, setHeaderRenameDraft] = useState("");
  const [headerRenameWidth, setHeaderRenameWidth] = useState<number | null>(null);
  const [isHeaderRenaming, setIsHeaderRenaming] = useState(false);
  const measuredTitleWidthRef = useRef<number>(0);
  const headerRenameRef = useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: headerRenameScrollMaskClass,
    updateScrollMask: updateHeaderRenameScrollMask,
  } = useInputScrollMask(headerRenameRef, [
    headerRenameDraft,
    headerRenameWidth,
    isHeaderRenaming,
  ]);
  useEffect(() => {
    measuredTitleWidthRef.current = 0;
    setHeaderRenameWidth(null);
  }, [chatId]);
  useEffect(() => {
    if (!isHeaderRenaming) return;
    const input = headerRenameRef.current;
    input?.focus();
    input?.select();
  }, [isHeaderRenaming]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [isFilesDrawerOpen, setIsFilesDrawerOpen] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<any | null>(null);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);

  // Extract all files referenced in this chat (from all messages and pending message)
  const chatFiles = React.useMemo(() => {
    const list: any[] = [];
    const seen = new Set<string>();

    const addFile = (file: any) => {
      if (!file) return;
      const key =
        file.id ||
        file.url ||
        file.publicUrl ||
        file.name ||
        file.filename ||
        JSON.stringify(file);
      if (!seen.has(key)) {
        seen.add(key);
        list.push(file);
      }
    };

    messages.forEach((msg) => {
      if (Array.isArray(msg.files)) {
        msg.files.forEach(addFile);
      }
    });

    if (pendingMessage?.files && Array.isArray(pendingMessage.files)) {
      pendingMessage.files.forEach(addFile);
    }

    return list;
  }, [messages, pendingMessage]);

  const previewFileUrl = React.useMemo(() => {
    if (!activePreviewFile) return "";
    return getFileUrl(activePreviewFile);
  }, [activePreviewFile]);

  const activePreviewKind =
    activePreviewFile && isImageFile(activePreviewFile) ? "image" : "file";

  const handleDownloadActiveFile = () => {
    if (!previewFileUrl) return;
    const a = document.createElement("a");
    a.href = previewFileUrl;
    a.download =
      activePreviewFile?.name || activePreviewFile?.filename || activePreviewKind;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const prevSidebarOpenRef = useRef<boolean | null>(null);
  const prevFilesDrawerOpenRef = useRef<boolean | null>(null);
  const savedChatScrollTopRef = useRef<number | null>(null);
  const wasAutoScrollPinnedRef = useRef<boolean>(false);
  const savedAnchorElementRef = useRef<{
    id: string;
    topOffset: number;
  } | null>(null);
  const prevActivePreviewFileRef = useRef<any>(null);
  const isRestoringScrollRef = useRef<boolean>(false);

  const handleOpenPreview = (file: any, fromDrawer = false) => {
    setShowScrollBottom(false);
    if (!activePreviewFile && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      savedChatScrollTopRef.current = container.scrollTop;
      wasAutoScrollPinnedRef.current = isAutoScrollPinnedRef.current;

      const containerRect = container.getBoundingClientRect();
      const messageElements = container.querySelectorAll("[id^='m-']");
      let anchor: { id: string; topOffset: number } | null = null;
      for (let i = 0; i < messageElements.length; i++) {
        const el = messageElements[i] as HTMLElement;
        const rect = el.getBoundingClientRect();
        if (rect.bottom > containerRect.top + 60) {
          if (el.id) {
            anchor = {
              id: el.id,
              topOffset: rect.top - containerRect.top,
            };
            break;
          }
        }
      }
      savedAnchorElementRef.current = anchor;
    }

    prevSidebarOpenRef.current = sidebarOpen;
    prevFilesDrawerOpenRef.current = fromDrawer || isFilesDrawerOpen;
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
    if (isFilesDrawerOpen) {
      setIsFilesDrawerOpen(false);
    }
    setActivePreviewFile(file);
  };

  const handleClosePreview = () => {
    setActivePreviewFile(null);
    const shouldReopenSidebar =
      prevSidebarOpenRef.current !== null
        ? prevSidebarOpenRef.current
        : typeof window !== "undefined" && window.innerWidth >= 1280;
    const shouldReopenDrawer = prevFilesDrawerOpenRef.current === true;

    requestAnimationFrame(() => {
      if (shouldReopenSidebar) {
        setSidebarOpen(true);
      }
      if (shouldReopenDrawer) {
        setIsFilesDrawerOpen(true);
      }
    });

    prevSidebarOpenRef.current = null;
    prevFilesDrawerOpenRef.current = null;
  };

  useEffect(() => {
    if (!activePreviewFile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClosePreview();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePreviewFile]);

  // Open in-page preview when media is selected (from Search Modal via context/global store, or legacy URL query)
  useEffect(() => {
    // 1. Check context or global pending file
    const file = pendingPreviewFile || getGlobalPendingPreview(chatId);
    if (file) {
      const fileChatId = file.chatId || file.chat_id;
      if (!fileChatId || String(fileChatId) === String(chatId)) {
        if (setPendingPreviewFile) {
          setPendingPreviewFile(null);
        }
        handleOpenPreview(file, false);
        return;
      }
    }

    // 2. Check legacy URL query params and immediately strip them from browser address bar
    const fileUrl = searchParams?.get("fileUrl");
    if (fileUrl) {
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        for (const key of ["fileUrl", "fileName", "fileId", "fileType"]) {
          url.searchParams.delete(key);
        }
        window.history.replaceState(window.history.state, "", url);
      }
      const fileName = searchParams.get("fileName") || "File";
      const fileId = searchParams.get("fileId") || fileUrl;
      const fileType = searchParams.get("fileType") || "";
      handleOpenPreview(
        {
          id: fileId,
          name: fileName,
          filename: fileName,
          url: fileUrl,
          publicUrl: fileUrl,
          type: fileType,
          chatId,
        },
        false
      );
    }
  }, [pendingPreviewFile, chatId]);

  const autoSendTriggeredRef = useRef(false);
  const hasInitialHashRef = useRef(
    typeof window !== "undefined" &&
      Boolean(window.location.hash) &&
      !isSettingsHash(window.location.hash)
  );
  const isAutoScrollPinnedRef = useRef(!hasInitialHashRef.current);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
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
  }, [showHeaderButtons]);

  // Handle scroll events to show/hide scroll-to-bottom button
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    if (activePreviewFile || isFilesDrawerOpen || isRestoringScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } =
      scrollContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isAtBottom = distanceToBottom <= 25;
    isAutoScrollPinnedRef.current = isAtBottom;
    setShowScrollBottom((prev) => (prev !== !isAtBottom ? !isAtBottom : prev));
  };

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

  // Restore exact scroll position when file preview closes
  useEffect(() => {
    if (prevActivePreviewFileRef.current && !activePreviewFile) {
      const targetScroll = savedChatScrollTopRef.current;
      const wasPinned = wasAutoScrollPinnedRef.current;
      const savedAnchor = savedAnchorElementRef.current;

      if ((targetScroll !== null || savedAnchor) && scrollContainerRef.current) {
        isRestoringScrollRef.current = true;

        const restoreScroll = () => {
          const container = scrollContainerRef.current;
          if (!container) return;

          if (wasPinned) {
            container.scrollTop = container.scrollHeight;
            isAutoScrollPinnedRef.current = true;
            setShowScrollBottom(false);
            return;
          }

          let restored = false;
          if (savedAnchor?.id) {
            const anchorEl = getTargetElement(savedAnchor.id);
            if (anchorEl) {
              const containerRect = container.getBoundingClientRect();
              const elemRect = anchorEl.getBoundingClientRect();
              const currentDiff = elemRect.top - containerRect.top;
              const delta = currentDiff - savedAnchor.topOffset;
              container.scrollTop += delta;
              restored = true;
            }
          }

          if (!restored && targetScroll !== null) {
            container.scrollTop = targetScroll;
          }

          isAutoScrollPinnedRef.current = false;
          const { scrollTop, scrollHeight, clientHeight } = container;
          const distanceToBottom = scrollHeight - scrollTop - clientHeight;
          setShowScrollBottom(distanceToBottom > 25);
        };

        // Immediate restore
        restoreScroll();

        // Multi-stage frame restore to account for drawer resize animation and layout settles
        requestAnimationFrame(() => {
          restoreScroll();
        });

        const t1 = setTimeout(restoreScroll, 40);
        const t2 = setTimeout(restoreScroll, 100);
        const t3 = setTimeout(restoreScroll, 200);
        const t4 = setTimeout(() => {
          restoreScroll();
          isRestoringScrollRef.current = false;
          handleScroll();
        }, 350);

        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
          clearTimeout(t4);
          isRestoringScrollRef.current = false;
        };
      }
      savedChatScrollTopRef.current = null;
      savedAnchorElementRef.current = null;
    }
    prevActivePreviewFileRef.current = activePreviewFile;
  }, [activePreviewFile]);

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    const ro = new ResizeObserver(() => {
      if (activePreviewFile || isRestoringScrollRef.current) return;
      if (isAutoScrollPinnedRef.current) {
        forceScrollToBottom();
      } else {
        handleScroll();
      }
    });
    ro.observe(scrollContainerRef.current);
    return () => ro.disconnect();
  }, [activePreviewFile]);

  // Auto-scroll pinning effect when messages, typing, or pending prompt update
  useEffect(() => {
    if (isAutoScrollPinnedRef.current) {
      forceScrollToBottom();
      const t1 = setTimeout(forceScrollToBottom, 60);
      const t2 = setTimeout(forceScrollToBottom, 180);
      const t3 = setTimeout(forceScrollToBottom, 320);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [messages.length, isTyping, pendingMessage]);

  // On initial load with hash: scroll directly to the targeted prompt section
  useEffect(() => {
    if (!hasInitialHashRef.current || messages.length === 0) return;

    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (!hash || isSettingsHash(hash)) return;
    const scrollToTarget = () => {
      const elem = getTargetElement(hash);
      if (elem && scrollContainerRef.current) {
        scrollToTocTarget(elem, scrollContainerRef.current);
      }
    };

    scrollToTarget();
    const t1 = setTimeout(scrollToTarget, 80);
    const t2 = setTimeout(scrollToTarget, 250);
    const t3 = setTimeout(scrollToTarget, 500);
    const t4 = setTimeout(() => {
      scrollToTarget();
      hasInitialHashRef.current = false;
    }, 900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [messages.length]);

  // Keep scroll glued to bottom on iOS Safari virtual keyboard resize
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

  // Optimistically show pending message immediately if this chat was just auto-created
  useEffect(() => {
    if (typeof window !== "undefined" && chatId) {
      const autoKey = `auto_send_${chatId}`;
      const autoDataStr = sessionStorage.getItem(autoKey);
      if (autoDataStr) {
        try {
          const autoData = JSON.parse(autoDataStr);
          if (autoData?.isTemporary) {
            setIsTemporary(true);
            addTemporaryChat(chatId);
          }
          if (autoData?.model) {
            restoreModel(autoData);
          }
          if (autoData?.think) {
            setThinkMode(true);
          }
          if (autoData?.prompt || (autoData?.files && autoData.files.length > 0)) {
            setPendingMessage({
              content: autoData.prompt || "",
              files: autoData.files || [],
              isThinkMode: !!autoData?.think,
            });
            setIsTyping(true);
          }
        } catch (e) {}
      }
    }
  }, [chatId]);

  useEffect(() => {
    setIsChatLoading(true);
    setMessages([]);
    setCurrentChatTitle("");
    const pending =
      pendingPreviewFile ||
      getGlobalPendingPreview(chatId) ||
      searchParams?.get("fileUrl");
    if (!pending) {
      setActivePreviewFile(null);
    }
    setIsFilesDrawerOpen(false);
    savedChatScrollTopRef.current = null;
    savedAnchorElementRef.current = null;
  }, [chatId]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (isSigningOut) return;
      router.replace(withCurrentHash("/gc"));
      return;
    }
    if (chatId) {
      loadChat();
      loadChats();
    }
  }, [user?.id, loading, isSigningOut, chatId, router]);

  const handleToggleArchive = async (id: string, archived: boolean) => {
    if (archived) {
      await chatService.toggleChatStar(supabase, id, false);
    }
    await chatService.toggleChatArchive(supabase, id, archived);
    await loadChats();
    toast.success(archived ? "Chat archived" : "Chat unarchived");
  };

  const loadChat = async () => {
    if (!user || !chatId) return;
    try {
      const details = await chatService.getChatDetails(supabase, chatId);
      if (!details) {
        router.push("/c");
        return;
      }
      setCurrentChatTitle(details.title || "");
      const dbMessages = details.messages || [];
      setMessages(dbMessages);
      setPendingMessage((prev) => {
        if (!prev) return null;
        const existsInDb = dbMessages.some(
          (m: any) =>
            m.role === "user" && m.content?.trim() === prev.content?.trim()
        );
        return existsInDb ? null : prev;
      });

      // Auto-heal legacy truncated titles without overwriting user-renamed shorter titles
      const firstMsg = details.messages
        ?.find((m: any) => m.role === "user")
        ?.content?.trim();
      const rawDbTitle = details.title?.trim() || "";
      const truncatedPrefix = rawDbTitle.replace(/(\.\.\.|…)$/, "").trim();
      const isTruncatedAutoTitle =
        rawDbTitle.endsWith("...") || rawDbTitle.endsWith("…");
      if (
        firstMsg &&
        (!rawDbTitle ||
          (isTruncatedAutoTitle &&
            truncatedPrefix.length > 0 &&
            firstMsg.startsWith(truncatedPrefix)))
      ) {
        supabase
          .from("chats")
          .update({ title: firstMsg })
          .eq("id", chatId)
          .then(() => {});
        setCurrentChatTitle(firstMsg);
        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, title: firstMsg } : c))
        );
      }

      // Check if this chat was just created with a pending auto-send prompt
      if (typeof window !== "undefined" && !autoSendTriggeredRef.current) {
        const autoKey = `auto_send_${chatId}`;
        const autoDataStr = sessionStorage.getItem(autoKey);
        if (autoDataStr) {
          sessionStorage.removeItem(autoKey);
          autoSendTriggeredRef.current = true;
          const autoData = JSON.parse(autoDataStr);
          if (autoData?.prompt || (autoData?.files && autoData.files.length > 0)) {
            if (autoData?.model) {
              restoreModel(autoData);
            }
            if (autoData?.think) {
              setThinkMode(true);
            }
            triggerAiGeneration(
              autoData.prompt || "",
              autoData?.model,
              !!autoData?.think,
              autoData?.files || []
            );
          }
        }
      }
    } catch (error) {
      console.error("Error loading chat:", error);
      toast.error("Failed to load chat");
      router.push("/c");
    } finally {
      setIsChatLoading(false);
    }
  };

  const streamAbortControllerRef = useRef<boolean>(false);

  const handleStop = () => {
    streamAbortControllerRef.current = true;
    setIsTyping(false);
    setThinkMode(false);
  };

  const streamAssistantResponse = async (
    userMessage: any,
    fullAssistantMessage: any,
    baseMessages?: any[]
  ) => {
    streamAbortControllerRef.current = false;
    const fullText = fullAssistantMessage?.content || "";
    const assistantId = fullAssistantMessage?.id;

    // Remove optimistic pending message
    setPendingMessage(null);

    setMessages((prev) => {
      const list = baseMessages ? [...baseMessages] : [...prev];
      const filtered = list.filter(
        (m) =>
          m.id !== userMessage.id &&
          m.id !== assistantId &&
          !(
            m.role === "user" &&
            m.content === userMessage.content &&
            (m.id?.startsWith("msg-") || m.id?.startsWith("pending-"))
          )
      );
      return [
        ...filtered,
        userMessage,
        { ...fullAssistantMessage, content: "" },
      ];
    });

    setIsTyping(true);

    const tokens = fullText.split(/(\s+)/);
    if (tokens.length === 0) {
      setIsTyping(false);
      return;
    }

    let displayed = "";
    const step = Math.max(1, Math.min(4, Math.ceil(tokens.length / 60)));
    const intervalMs = 10;

    for (let i = 0; i < tokens.length; i += step) {
      if (streamAbortControllerRef.current) {
        displayed = fullText;
        break;
      }

      displayed += tokens.slice(i, i + step).join("");
      const snapshot = displayed;

      setMessages((prev) => {
        if (prev.length === 0) return prev;
        const copy = [...prev];
        const lastIdx = copy.length - 1;
        if (copy[lastIdx] && copy[lastIdx].id === assistantId) {
          copy[lastIdx] = { ...copy[lastIdx], content: snapshot };
        }
        return copy;
      });

      if (isAutoScrollPinnedRef.current && scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop =
          scrollContainerRef.current.scrollHeight;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }

    // Final update with complete content
    setMessages((prev) => {
      const copy = [...prev];
      const lastIdx = copy.length - 1;
      if (copy[lastIdx] && copy[lastIdx].id === assistantId) {
        copy[lastIdx] = { ...copy[lastIdx], content: fullText };
      }
      return copy;
    });

    setIsTyping(false);
    setThinkMode(false);
    if (isAutoScrollPinnedRef.current) {
      forceScrollToBottom();
    }
  };

  const triggerAiGeneration = async (
    promptText: string,
    modelOverride?: string,
    thinkOverride?: boolean,
    filesOverride?: any[]
  ) => {
    const isThink = thinkOverride !== undefined ? thinkOverride : thinkMode;
    const currentFiles = filesOverride || [];
    setIsTyping(true);
    setPendingMessage({
      content: promptText,
      files: currentFiles,
      isThinkMode: isThink,
    });
    isAutoScrollPinnedRef.current = true;
    setShowScrollBottom(false);
    setTimeout(forceScrollToBottom, 0);
    setTimeout(forceScrollToBottom, 60);
    setTimeout(forceScrollToBottom, 180);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      let authToken = token;
      if (!authToken) {
        const { data: sessionData } = await supabase.auth.getSession();
        authToken = sessionData?.session?.access_token || null;
      }
      if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
      }

      const reqStart = Date.now();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify(
          withChatPreferences({
            chatId,
            message: promptText,
            files: currentFiles,
            model: modelOverride || selectedModel,
            think: isThink,
          })
        ),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to generate response");
      }

      const result = await response.json();
      const actualElapsedSecs = Math.max(
        1,
        Math.round((Date.now() - reqStart) / 1000)
      );
      if (result.assistantMessage) {
        if (isThink || result.assistantMessage.metadata?.think) {
          result.assistantMessage.metadata = {
            ...(result.assistantMessage.metadata || {}),
            think: true,
            thinkTime: actualElapsedSecs,
          };
        }
      }

      if (result.assistantMessage && result.userMessage) {
        await streamAssistantResponse(
          result.userMessage,
          result.assistantMessage
        );
      } else {
        const details = await chatService.getChatDetails(supabase, chatId);
        if (details?.messages) {
          setMessages(details.messages);
        }
        setIsTyping(false);
        setPendingMessage(null);
        setThinkMode(false);
      }
      await loadChats();
    } catch (error: any) {
      console.error("AI generation error:", error);
      toast.error(error.message || "Failed to generate response");
      setInputValue(promptText);
      setIsTyping(false);
      setPendingMessage(null);
      setThinkMode(false);
    }
  };

  const handleEditAndResend = async (
    messageId: string,
    newContent: string,
    messageIndex: number
  ) => {
    if (!newContent.trim() || !user || !chatId) return;

    // Abort active stream immediately if currently generating
    streamAbortControllerRef.current = true;

    // 1. Truncate local messages array up to messageIndex
    const remainingMessages = messages.slice(0, messageIndex);
    setMessages(remainingMessages);

    // 2. Set pending message and typing indicator
    const currentThinkMode = thinkMode;
    setPendingMessage({
      content: newContent,
      files: [],
      isThinkMode: currentThinkMode,
    });
    setIsTyping(true);
    isAutoScrollPinnedRef.current = true;
    setShowScrollBottom(false);
    setTimeout(forceScrollToBottom, 0);
    setTimeout(forceScrollToBottom, 60);
    setTimeout(forceScrollToBottom, 180);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      let authToken = token;
      if (!authToken) {
        const { data: sessionData } = await supabase.auth.getSession();
        authToken = sessionData?.session?.access_token || null;
      }
      if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
      }

      // 3. Call /api/chat with truncateMessageId to prune DB messages from that point
      const reqStart = Date.now();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify(
          withChatPreferences({
            chatId,
            message: newContent,
            files: [],
            truncateMessageId: messageId,
            model: selectedModel,
            think: currentThinkMode,
          })
        ),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to regenerate response");
      }

      const result = await response.json();
      const actualElapsedSecs = Math.max(
        1,
        Math.round((Date.now() - reqStart) / 1000)
      );
      if (result.assistantMessage) {
        if (currentThinkMode || result.assistantMessage.metadata?.think) {
          result.assistantMessage.metadata = {
            ...(result.assistantMessage.metadata || {}),
            think: true,
            thinkTime: actualElapsedSecs,
          };
        }
      }
      if (result.userMessage && result.assistantMessage) {
        await streamAssistantResponse(
          result.userMessage,
          result.assistantMessage,
          remainingMessages
        );
      } else {
        await loadChat();
        setIsTyping(false);
        setPendingMessage(null);
      }
      await loadChats();
    } catch (error: any) {
      console.error("Error editing message:", error);
      toast.error(error.message || "Failed to regenerate response");
      await loadChat();
      setIsTyping(false);
      setPendingMessage(null);
    }
  };

  const handleRegenerate = async (
    assistantMsg?: Message,
    assistantIndex?: number
  ) => {
    if (isTyping || !user || !chatId) return;

    let targetIdx =
      typeof assistantIndex === "number" ? assistantIndex : messages.length - 1;

    // Find the nearest preceding user message to regenerate from
    let userMsgIdx = -1;
    for (let i = targetIdx - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        userMsgIdx = i;
        break;
      }
    }

    if (userMsgIdx === -1) {
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === "user") {
          userMsgIdx = i;
          break;
        }
      }
    }

    if (userMsgIdx === -1) {
      toast.error("No prompt found to regenerate.");
      return;
    }

    const userMsg = messages[userMsgIdx];
    await handleEditAndResend(userMsg.id, userMsg.content, userMsgIdx);
  };

  const handleSend = async (customMessage?: string) => {
    const isCustom = typeof customMessage === "string";
    const textToSend = isCustom ? customMessage.trim() : inputValue.trim();
    const currentFiles = isCustom ? [] : [...uploadedFiles];
    const previewFileSnapshot = activePreviewFile;

    if (!textToSend && currentFiles.length === 0 && !previewFileSnapshot)
      return;
    if (!user || isTyping) return;

    // If a file preview is open, snapshot it to send with this message and auto-close preview
    let previewFileData: any = null;
    if (previewFileSnapshot) {
      previewFileData = {
        name:
          previewFileSnapshot.name || previewFileSnapshot.filename || "file",
        filename:
          previewFileSnapshot.filename || previewFileSnapshot.name || "file",
        url:
          getFileUrl(previewFileSnapshot) ||
          previewFileSnapshot.url ||
          previewFileSnapshot.publicUrl ||
          "",
        publicUrl:
          previewFileSnapshot.publicUrl ||
          getFileUrl(previewFileSnapshot) ||
          previewFileSnapshot.url ||
          "",
        type: previewFileSnapshot.type || "",
        size: previewFileSnapshot.size || 0,
      };
      handleClosePreview();
    }

    const messageContent = isCustom ? customMessage.trim() : inputValue;

    if (!isCustom) {
      setInputValue("");
      setUploadedFiles([]);
    }
    const currentThinkMode = thinkMode;

    const allPendingFiles = [...currentFiles];
    if (previewFileData) {
      allPendingFiles.push(previewFileData);
    }

    setPendingMessage({
      content: messageContent,
      files: allPendingFiles,
      isThinkMode: currentThinkMode,
    });
    setIsTyping(true);
    isAutoScrollPinnedRef.current = true;
    setShowScrollBottom(false);

    // Immediate scroll + interval scrolls through iOS Safari keyboard dismissal
    setTimeout(forceScrollToBottom, 0);
    setTimeout(forceScrollToBottom, 60);
    setTimeout(forceScrollToBottom, 150);
    setTimeout(forceScrollToBottom, 320);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let fileData: any[] = [];
      if (previewFileData) {
        fileData.push(previewFileData);
      }
      if (currentFiles.length > 0) {
        setIsUploading(true);
        for (const file of currentFiles) {
          const formData = new FormData();
          formData.append("file", file);
          const uploadHeaders: Record<string, string> = {};
          if (token) {
            uploadHeaders["Authorization"] = `Bearer ${token}`;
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
        setIsUploading(false);
      }

      const reqStart = Date.now();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify(
          withChatPreferences({
            chatId,
            message: messageContent,
            files: fileData,
            model: selectedModel,
            think: currentThinkMode,
          })
        ),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to send message");
      }

      const result = await response.json();
      const actualElapsedSecs = Math.max(
        1,
        Math.round((Date.now() - reqStart) / 1000)
      );
      if (result.assistantMessage) {
        if (currentThinkMode || result.assistantMessage.metadata?.think) {
          result.assistantMessage.metadata = {
            ...(result.assistantMessage.metadata || {}),
            think: true,
            thinkTime: actualElapsedSecs,
          };
        }
      }

      if (result.userMessage && result.assistantMessage) {
        await streamAssistantResponse(
          result.userMessage,
          result.assistantMessage
        );
      } else {
        await loadChat();
        setIsTyping(false);
        setPendingMessage(null);
      }
      await loadChats();
    } catch (error: any) {
      console.error("Error sending message:", error);
      toast.error(error.message || "Failed to send message");
      if (!isCustom) {
        setInputValue(messageContent);
        setUploadedFiles(currentFiles);
      }
      setIsTyping(false);
      setIsUploading(false);
      setPendingMessage(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMessage = async (
    messageId: string,
    messageIndex: number
  ) => {
    if (!chatId || isTyping) return;
    try {
      let actualIndex = messages.findIndex((m) => m.id === messageId);
      if (
        actualIndex === -1 &&
        typeof messageIndex === "number" &&
        messages[messageIndex]
      ) {
        actualIndex = messageIndex;
      }
      const targetMsg = actualIndex !== -1 ? messages[actualIndex] : null;
      if (!targetMsg) return;

      const trueId = targetMsg.id;
      let pairedAssistantId: string | undefined = undefined;
      if (
        targetMsg.role === "user" &&
        actualIndex + 1 < messages.length &&
        messages[actualIndex + 1]?.role === "assistant"
      ) {
        pairedAssistantId = messages[actualIndex + 1].id;
      }

      const idsToRemove = new Set([trueId]);
      if (pairedAssistantId) {
        idsToRemove.add(pairedAssistantId);
      }
      const remainingMessages = messages.filter((m) => !idsToRemove.has(m.id));
      setMessages(remainingMessages);

      if (remainingMessages.length === 0) {
        // If chat becomes empty (single message chat), delete whole chat and open Chat instantly
        deleteChat(chatId).catch(console.error);
        toast.success("Chat deleted");
        router.replace("/c");
        return;
      }

      await chatService.deleteMessage(
        supabase,
        trueId,
        pairedAssistantId,
        chatId
      );
      toast.success("Message deleted");
      await loadChats();
    } catch (error: any) {
      console.error("Error deleting message:", error);
      toast.error(error.message || "Failed to delete message");
      await loadChat();
    }
  };

  // Dynamic document title: "CloseAI | <chat title>"
  const firstUserMsg = messages.find((m) => m.role === "user")?.content?.trim();
  const rawTitle =
    currentChatTitle ||
    chats.find((c) => c.id === chatId)?.title ||
    pendingMessage?.content?.trim() ||
    firstUserMsg ||
    "";
  const cleanTitle = normalizeChatTitle(rawTitle);

  const cacheTitleWidth = useCallback(
    (width: number) => {
      measuredTitleWidthRef.current = Math.ceil(width);
      saveChatTitleWidth(chatId, width, cleanTitle);
    },
    [chatId, cleanTitle]
  );

  useEffect(() => {
    if (cleanTitle) {
      document.title = `CloseAI \u007C ${cleanTitle}`;
    } else {
      document.title = "CloseAI";
    }
    return () => {
      document.title = "CloseAI";
    };
  }, [cleanTitle]);

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <title>{cleanTitle ? `CloseAI \u007C ${cleanTitle}` : "CloseAI"}</title>
      {/* Sidebar */}
      <Sidebar
        user={user}
        chats={chats}
        currentChatId={chatId}
        onChatSelect={(id) => router.push(`/c/${id}`)}
        onNewChat={() => {
          if (typeof window !== "undefined" && window.innerWidth < 1280) {
            setSidebarOpen(false);
          }
          router.push("/c");
        }}
        onDeleteChat={(id) => {
          deleteChat(id)
            .then(() => toast.success("Chat deleted"))
            .catch(() => toast.error("Failed to delete chat"));
          if (id === chatId) {
            router.replace("/c");
          }
        }}
        onToggleStar={async (id, starred) => {
          if (starred) {
            await chatService.toggleChatArchive(supabase, id, false);
          }
          await chatService.toggleChatStar(supabase, id, starred);
          loadChats();
          toast.success(starred ? "Chat pinned" : "Chat unpinned");
        }}
        onToggleArchive={handleToggleArchive}
        onRenameChat={async (chat, title) => {
          const prevTitle = chat.title;
          setChats((prev) =>
            prev.map((c) => (c.id === chat.id ? { ...c, title } : c))
          );
          if (chat.id === chatId) setCurrentChatTitle(title);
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
            if (chat.id === chatId) setCurrentChatTitle(prevTitle);
            toast.error("Failed to rename chat");
          }
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isOpen={sidebarOpen}
        onToggle={handleToggleSidebar}
        isLoading={isChatsLoading || loading || isSigningOut}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden selection:bg-secondary selection:text-foreground">
        {/* Transparent Floating Header - Buttons float cleanly on top, no background bar/patti */}
        <header className="absolute top-0 left-0 right-0 z-30 h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 flex items-center justify-between gap-2 select-none pointer-events-none">
          {(showHeaderButtons || !!chatId) && (
            activePreviewFile ? (
            /* PREVIEW HEADER: Filename on left, Download + Close on right */
            <>
              <div className="flex items-center gap-2 pointer-events-auto pl-3 sm:pl-0 min-w-0 pr-3">
                <span className="text-foreground font-semibold text-[14.5px] sm:text-base truncate max-w-[260px] sm:max-w-md select-none">
                  {activePreviewFile.name ||
                    activePreviewFile.filename ||
                    (activePreviewKind === "image" ? "Image" : "File")}
                </span>
              </div>

              <div className="flex items-center pointer-events-auto pr-3 sm:pr-1 shrink-0">
                {/* Separate Download and Close buttons with gap-2 */}
                <div className="flex items-center gap-2">
                  {previewFileUrl && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={handleDownloadActiveFile}
                          className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                          aria-label={`Download ${activePreviewKind}`}
                        >
                          <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={5}
                        className="text-base"
                      >
                        Download {activePreviewKind}
                      </TooltipContent>
                    </Tooltip>
                  )}

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={handleClosePreview}
                        className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                        aria-label={`Close ${activePreviewKind}`}
                      >
                        <X className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      align="end"
                      sideOffset={5}
                      className="text-base"
                    >
                      Close {activePreviewKind}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </>
          ) : (
            /* NORMAL CHAT HEADER: Sidebar toggle on left, Share & Chat options on right */
            <>
              <div className="xl:hidden flex items-center pointer-events-auto pl-3 sm:pl-0 shrink-0">
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSidebarBtnHovered(false);
                          handleToggleSidebar();
                        }}
                        onMouseEnter={() => setIsSidebarBtnHovered(true)}
                        onMouseLeave={() => setIsSidebarBtnHovered(false)}
                        onBlur={() => setIsSidebarBtnHovered(false)}
                        className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                        disabled={sidebarOpen}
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

                  {/* New chat button for small screen devices */}
                  {/* <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined" && window.innerWidth < 1280) {
                            setSidebarOpen(false);
                          }
                          router.push("/c");
                        }}
                        className="sm:hidden group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                        disabled={sidebarOpen}
                        aria-label="New Chat"
                      >
                        <SquarePen className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      align="start"
                      sideOffset={5}
                      className="text-base"
                    >
                      New Chat
                    </TooltipContent>
                  </Tooltip> */}
                </div>
              </div>

              <div className="flex-1 min-w-0 flex items-center justify-center xl:justify-start pointer-events-none">
                {!isTemporary && !isFilesDrawerOpen && (
                  <DropdownMenu modal={false} open={optionsMenuOpen} onOpenChange={setOptionsMenuOpen}>
                    <Tooltip open={optionsMenuOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            className={cn(
                              "group pointer-events-auto h-10 w-fit max-w-[min(100%,320px)] xl:max-w-[min(100%,var(--header-pill-max-w,calc((100%_-_668px)/2)))] min-w-0 shrink rounded-full px-4 bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none data-[state=open]:bg-secondary text-foreground flex items-center gap-1 transition-colors cursor-pointer outline-none focus:outline-none select-none",
                              (optionsMenuOpen || isHeaderRenaming) && "bg-secondary text-foreground"
                            )}
                            aria-label={cleanTitle ? `Chat options for ${cleanTitle}` : "Loading chat title"}
                          >
                            {isHeaderRenaming ? (
                              <input
                                ref={headerRenameRef}
                                autoFocus
                                size={1}
                                value={headerRenameDraft}
                                style={
                                  headerRenameWidth
                                    ? { width: `${headerRenameWidth}px` }
                                    : undefined
                                }
                                onChange={(event) => setHeaderRenameDraft(event.target.value)}
                                onScroll={updateHeaderRenameScrollMask}
                                onFocus={(event) => event.currentTarget.select()}
                                onClick={(event) => event.stopPropagation()}
                                onBlur={async () => {
                                  const title = headerRenameDraft.trim();
                                  if (title && title !== cleanTitle) {
                                    const prevTitle =
                                      currentChatTitle ||
                                      chats.find((c) => c.id === chatId)?.title ||
                                      "";
                                    setCurrentChatTitle(title);
                                    setChats((prev) =>
                                      prev.map((c) =>
                                        c.id === chatId ? { ...c, title } : c
                                      )
                                    );
                                    try {
                                      await chatService.renameChat(supabase, chatId, title);
                                      updateStoredChatTitle(chatId, title);
                                      updateStoredChatTitle(chatId, title, SHARED_TITLE_WIDTH_CONFIG);
                                      await loadChats();
                                      toast.success("Chat renamed");
                                    } catch {
                                      setCurrentChatTitle(prevTitle);
                                      setChats((prev) =>
                                        prev.map((c) =>
                                          c.id === chatId ? { ...c, title: prevTitle } : c
                                        )
                                      );
                                      toast.error("Failed to rename chat");
                                    }
                                  }
                                  setIsHeaderRenaming(false);
                                }}
                                onKeyDown={(event) => {
                                  event.stopPropagation();
                                  if (event.key === "Escape") {
                                    setHeaderRenameDraft(cleanTitle);
                                    setIsHeaderRenaming(false);
                                  }
                                  if (event.key === "Enter") event.currentTarget.blur();
                                }}
                                className={cn(
                                  "chat-title-rename min-w-0 max-w-full shrink border-0 bg-transparent p-0 text-base font-medium text-foreground outline-none",
                                  headerRenameScrollMaskClass
                                )}
                              />
                            ) : cleanTitle ? (
                              <OverflowMarquee
                                text={cleanTitle}
                                className="min-w-0 text-base font-medium"
                                onMeasure={cacheTitleWidth}
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                style={{ width: titleSkeletonWidth }}
                                className="block h-5 min-w-0 max-w-full shrink animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60"
                              />
                            )}
                            <ChevronDown className={cn(
                              "h-5 w-5 shrink-0 text-muted-foreground group-hover:text-foreground",
                              optionsMenuOpen && "text-foreground"
                            )} />
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                    </Tooltip>

                    <DropdownMenuContent
                      align={typeof window !== "undefined" && window.innerWidth < 1280 ? "center" : "start"}
                      sideOffset={5}
                      style={{ width: dockWidth || 233 }}
                      className="max-w-[var(--radix-dropdown-menu-content-available-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#101010] border border-border/80"
                    >
                      <DropdownMenuItem
                        onClick={async () => {
                          const currentChat = chats.find((c) => c.id === chatId);
                          const isStarred = !!currentChat?.starred;
                          if (!isStarred) {
                            await chatService.toggleChatArchive(
                              supabase,
                              chatId,
                              false
                            );
                          }
                          await chatService.toggleChatStar(
                            supabase,
                            chatId,
                            !isStarred
                          );
                          loadChats();
                          toast.success(
                            isStarred ? "Chat unpinned" : "Chat pinned"
                          );
                        }}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        {chats.find((c) => c.id === chatId)?.starred ? (
                          <>
                            <PinOff className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                            <span>Unpin chat</span>
                          </>
                        ) : (
                          <>
                            <Pin className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                            <span>Pin chat</span>
                          </>
                        )}
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={async () => {
                          const currentChat = chats.find((c) => c.id === chatId);
                          const isArchived = !!currentChat?.archived;
                          await handleToggleArchive(chatId, !isArchived);
                        }}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        {chats.find((c) => c.id === chatId)?.archived ? (
                          <ArchiveX className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        ) : (
                          <Archive className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        )}
                        <span>
                          {chats.find((c) => c.id === chatId)?.archived
                            ? "Unarchive chat"
                            : "Archive chat"}
                        </span>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => setIsFilesDrawerOpen(true)}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        <Folders className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        <span>View Attachments</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          setHeaderRenameDraft(cleanTitle || "");
                          const lockedWidth =
                            measuredTitleWidthRef.current > 0
                              ? Math.min(measuredTitleWidthRef.current, MAX_CHAT_TITLE_WIDTH)
                              : readStoredChatTitleWidth(chatId);
                          setHeaderRenameWidth(lockedWidth);
                          setIsHeaderRenaming(true);
                          setOptionsMenuOpen(false);
                        }}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        <Pencil className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        <span>Rename chat</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => void copyChatLink(chatId, "Link copied!")}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        <Copy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        <span>Copy chat</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          if (typeof window !== "undefined" && window.innerWidth < 1280) {
                            setSidebarOpen(false);
                          }
                          router.push("/c");
                        }}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors xl:hidden"
                      >
                        <SquarePen className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                        <span>New chat</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setShowDeleteModal(true)}
                        className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-red-500  hover:bg-red-500/10 focus:bg-red-500/10 data-[highlighted]:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-5 h-5 text-red-600 group-hover:text-red-500" />
                        <span>Delete chat</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="flex items-center pointer-events-auto pr-3 sm:pr-1 shrink-0">
                {!isFilesDrawerOpen && (
                  isTemporary ? (
                  /* Save chat button for temporary chat */
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setShowSaveChatModal(true)}
                        className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center text-sm sm:text-base font-medium transition-colors cursor-pointer outline-none focus:outline-none select-none"
                        aria-label="Save chat"
                      >
                        <Bookmark className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      align="end"
                      sideOffset={5}
                      className="text-base"
                    >
                      Save chat
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  /* Share button */
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Share"
                        disabled={isSharing}
                        onClick={handleShareClick}
                        className="group inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border/80 text-foreground transition-colors cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white enabled:hover:bg-secondary enabled:active:bg-secondary disabled:opacity-60 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:hover:bg-transparent bg-background dark:border-none dark:focus-visible:ring-offset-[#101010]"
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
                ))}
              </div>
            </>
          )
        )}
      </header>

        {/* Full-Height Scrollable Message Stream — smooth scrolling with native OS scrollbar */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className={cn(
            "flex-1 w-full overflow-x-hidden relative flex flex-col overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]",
            isOverflowing && "scroll-fade-y",
            canScrollUp && "scroll-fade-top",
            canScrollDown && "scroll-fade-bottom"
          )}
        >
          <div
            ref={scrollContentRef}
            className="flex shrink-0 flex-col min-h-full pt-14"
          >
            {/* File Preview In-Page Viewer */}
            {activePreviewFile && (
              <div className="flex-1 flex flex-col min-h-0 pb-4">
                <FilePreviewViewer
                  file={activePreviewFile}
                  onClose={handleClosePreview}
                />
              </div>
            )}

            {/* Messages Container or Loader */}
            {isSigningOut || (isChatLoading && !pendingMessage && messages.length === 0 && !activePreviewFile) || (loading && !user) ? (
              <div className="flex-1 w-full h-full flex flex-col items-center justify-center pb-16 text-muted-foreground">
                <Loader className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className={cn("flex-1 pb-4 sm:pb-6", activePreviewFile && "hidden")}>
                <MessageList
                  messages={messages}
                  user={user}
                  chatId={chatId}
                  isTyping={isTyping}
                  pendingMessage={pendingMessage}
                  onRegenerate={handleRegenerate}
                  onSendMessage={handleSend}
                  onEditAndResend={handleEditAndResend}
                  onDeleteMessage={handleDeleteMessage}
                  isTemporary={isTemporary}
                  isGuest={false}
                />
              </div>
            )}

            {/* Bottom description scrolls with content and settles right above the chat input pill at max scroll */}
            {showHeaderButtons &&
              !activePreviewFile &&
              !(isChatLoading && !pendingMessage && messages.length === 0) &&
              !(loading && !user) && (
                <div className="w-full max-w-3xl mx-auto px-6 pt-1 mt-auto text-center select-none shrink-0">
                  <p className="text-sm text-muted-foreground font-normal tracking-tight leading-tight">
                    CloseAI can make mistakes. Please double-check responses.
                  </p>
                </div>
              )}

            {/* Reserve dock height inside the full-height scroll stream */}
            {showHeaderButtons && (
              <div
                aria-hidden="true"
                className="shrink-0 mt-auto pointer-events-none"
                style={{ height: dockHeight > 0 ? `${dockHeight}px` : undefined }}
              />
            )}
          </div>
        </div>

        {/* Floating Input Dock overlaid outside the scroll mask while preserving symmetrical top/bottom scrollbar masks */}
        {showHeaderButtons && (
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
                onStop={handleStop}
                uploadedFiles={uploadedFiles}
                onFilesChange={setUploadedFiles}
                isTyping={isTyping}
                isUploading={isUploading}
                showDisclaimer={false}
                {...composerProps}
                isGuest={isGuest}
                isTemporary={isTemporary}
              >
                {/* Dynamic Floating Scroll-to-Bottom Button — stays right above input pill */}
                <AnimatePresence>
                  {showScrollBottom && !activePreviewFile && !isFilesDrawerOpen && (
                    <div className="absolute bottom-full mb-3 inset-x-0 flex justify-center pointer-events-none z-30">
                      <div className="pointer-events-auto">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={() => {
                                isAutoScrollPinnedRef.current = true;
                                scrollToBottom("smooth");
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

        {/* Right-Edge TOC Navigator — placed relative to Main Chat Area so it glides beside scrollbar when drawer opens */}
        {showHeaderButtons && !isChatLoading && !activePreviewFile && (
          <TocNavigator messages={messages} containerRef={scrollContainerRef} />
        )}
      </div>

      <DeleteModal
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        itemTitle={currentChatTitle || "Chat"}
        promptText={
          messages.find((m) => m.role === "user")?.content ||
          currentChatTitle ||
          "Chat"
        }
        files={messages.find((m) => m.role === "user")?.files}
        isGuest={isGuest}
        onConfirm={() => {
          setShowDeleteModal(false);
          deleteChat(chatId)
            .then(() => toast.success("Chat deleted"))
            .catch(() => toast.error("Failed to delete chat"));
          router.replace("/c");
        }}
      />

      <FilesDrawer
        isOpen={isFilesDrawerOpen}
        onOpenChange={setIsFilesDrawerOpen}
        files={chatFiles}
        title="Attachments"
        placement="right"
        backdrop="blur"
        onFileSelect={(file) => {
          handleOpenPreview(file, true);
        }}
      />

      <SaveChatModal
        open={showSaveChatModal}
        onOpenChange={setShowSaveChatModal}
        itemTitle={currentChatTitle || "Chat"}
        promptText={
          messages.find((m) => m.role === "user")?.content ||
          currentChatTitle ||
          "Chat"
        }
        files={messages.find((m) => m.role === "user")?.files}
        isGuest={isGuest}
        onConfirm={handleSaveChat}
      />
    </div>
  );
}
