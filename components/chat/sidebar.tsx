"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { User } from "@supabase/supabase-js";
import { Chat, chatService } from "@/lib/chat-service";
import { supabase } from "@/lib/supabase";
import { SHARED_TITLE_WIDTH_CONFIG, updateStoredChatTitle } from "@/lib/chat-title";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/components/subscription-provider";
import { formatPlanLabel } from "@/lib/plans";
import { CloseAIIcon } from "@/components/brand/logo";
import { useInputScrollMask } from "@/components/ui/input";
import {
  Plus,
  Search,
  Trash2,
  Upload,
  MoreHorizontal,
  Pin,
  PinOff,
  Copy,
  Pencil,
  Settings,
  LogOut,
  PanelLeft,
  PanelRight,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  Check,
  User as UserIcon,
  HelpCircle,
  ShieldCheck,
  Clock,
  PenLine,
  ArrowDownCircle,
  Command,
  FileText,
  Info,
  Bug,
  LifeBuoy,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Archive,
  ArchiveX,
  Download,
  ArrowUpRight,
  Store,
  SquarePen,
  Image as ImageIcon,
  Globe,
  X,
  CreditCard,
  Database,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DESKTOP_MENU_GAP,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from "@/components/ui/hover-card";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  AnimatedChevron,
  AnimatedComingSoonText,
  AnimatedSearchClose,
  OverflowMarquee,
} from "@/components/ui/animated";
import { LogoutModal } from "@/components/modals/log-out-modal";
import { DeleteModal } from "@/components/modals/delete-chat-modal";
import { ShareChatModal, copyChatLink } from "@/components/modals/share-chat-modal";
import { ReportBugModal } from "@/components/modals/report-bug-modal";
import { SearchModal } from "@/components/modals/search-modal";
import toast from "@/lib/toast";
import { openSettings, isSettingsHash, SettingsSection } from "@/lib/settings-hash";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { SWIPE_SETTLE, useSwipeDismiss } from "@/lib/touch";
import { motion, useReducedMotion } from "framer-motion";

// Radix measures from the trigger, while the visible gap starts at the panel edge.
const ACCOUNT_SUBMENU_OFFSET = DESKTOP_MENU_GAP + 1 + 8; // border and p-2
const railMenuOffset = (buttonWidth: number) => (60 - buttonWidth) / 2 + DESKTOP_MENU_GAP;

const SUPPORT_LINKS = [
  { href: "/support/help-center", target: "_blank", rel: "noopener noreferrer", label: "Help Center", icon: HelpCircle },
  { href: "/support/privacy-center", target: "_blank", rel: "noopener noreferrer", label: "Privacy center", icon: ShieldCheck },
];

function SupportMenuItems({ className, onClick }: { className: string; onClick?: () => void }) {
  return (
    <>
      {SUPPORT_LINKS.map(({ href, label, icon: Icon, target, rel }) => (
        <DropdownMenuItem key={href} asChild>
          <Link href={href} target={target} rel={rel} onClick={onClick} className={className}>
            <Icon className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
            <span>{label}</span>
            <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
          </Link>
        </DropdownMenuItem>
      ))}
    </>
  );
}

function ResponsiveSidebarLabel({
  desktop,
  mobile,
  comingSoon = false,
}: {
  desktop: string;
  mobile: string;
  comingSoon?: boolean;
}) {
  if (comingSoon) {
    return (
      <>
        <span className="max-xl:hidden inline-flex">
          <AnimatedComingSoonText
            label={desktop}
            comingSoonText="Coming soon"
            className="!cursor-not-allowed"
          />
        </span>
        <span className="xl:hidden inline-flex">
          <AnimatedComingSoonText
            label={mobile}
            comingSoonText="Coming soon"
            className="!cursor-not-allowed"
          />
        </span>
      </>
    );
  }

  return (
    <>
      <span className="whitespace-nowrap max-xl:hidden">{desktop}</span>
      <span className="whitespace-nowrap xl:hidden">{mobile}</span>
    </>
  );
}

interface SidebarProps {
  user: User | null;
  chats: Chat[];
  currentChatId: string | null;
  onChatSelect: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onToggleStar: (chatId: string, starred: boolean) => void;
  onToggleArchive?: (chatId: string, archived: boolean) => void;
  onRenameChat?: (chat: Chat, title: string) => void | Promise<void>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  isLoading?: boolean;
  isGuest?: boolean;
  onOpenLoginModal?: (options?: { description?: string; title?: string }) => void;
  onOpenWebSearchModal?: (options?: { description?: string; title?: string }) => void;
  onOpenAdvancedFeaturesModal?: (options?: { description?: string; title?: string }) => void;
  onWebSearchHover?: () => void;
}

const groupChats = (chats: Chat[]) => {
  const groups: Record<string, Chat[]> = {
    Pinned: [],
    Archived: [],
    Recents: [],
  };

  chats.forEach((chat) => {
    if (chat.starred) {
      groups["Pinned"].push(chat);
      return;
    }

    if (chat.archived) {
      groups["Archived"].push(chat);
      return;
    }

    groups["Recents"].push(chat);
  });

  return groups;
};

interface SidebarChatItemProps {
  chat: Chat;
  dockWidth: number | null;
  isSelected: boolean;
  onChatSelect: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  onToggleStar: (id: string, starred: boolean) => void;
  onToggleArchive?: (id: string, archived: boolean) => void;
  setChatToDelete: (chat: Chat) => void;
  onShareChat: (chat: Chat) => void;
  onRenameChat?: (chat: Chat, title: string) => void | Promise<void>;
}

/**
 * Top-level memoized item. Immune to AI stream re-renders in ChatPage.
 * Does not unmount/remount on parent render, completely eliminating hover flicker.
 */
const SidebarChatItem = React.memo(
  function SidebarChatItem({
    chat,
    dockWidth,
    isSelected,
    onChatSelect,
    isOpen,
    onToggle,
    onToggleStar,
    onToggleArchive,
    setChatToDelete,
    onShareChat,
    onRenameChat,
  }: SidebarChatItemProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [draftTitle, setDraftTitle] = useState(chat.title || "Chat");
    const renameInputRef = useRef<HTMLInputElement>(null);
    const {
      scrollMaskClass: renameScrollMaskClass,
      updateScrollMask: updateRenameScrollMask,
    } = useInputScrollMask(renameInputRef, [draftTitle, editing]);
    const cancelRenameRef = useRef(false);

    const onChatSelectRef = useRef(onChatSelect);
    onChatSelectRef.current = onChatSelect;
    const onToggleRef = useRef(onToggle);
    onToggleRef.current = onToggle;
    const onToggleStarRef = useRef(onToggleStar);
    onToggleStarRef.current = onToggleStar;
    const onToggleArchiveRef = useRef(onToggleArchive);
    onToggleArchiveRef.current = onToggleArchive;
    const setChatToDeleteRef = useRef(setChatToDelete);
    setChatToDeleteRef.current = setChatToDelete;

    useEffect(() => {
      if (!isOpen) setMenuOpen(false);
    }, [isOpen]);

    useEffect(() => {
      if (!editing) return;
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }, [editing]);

    useEffect(() => {
      const beginRename = (event: Event) => {
        if ((event as CustomEvent<string>).detail !== chat.id) return;
        setDraftTitle(chat.title || "Chat");
        setEditing(true);
      };
      window.addEventListener("closeai:rename-chat", beginRename);
      return () => window.removeEventListener("closeai:rename-chat", beginRename);
    }, [chat.id, chat.title]);

    const saveRename = () => {
      if (cancelRenameRef.current) {
        cancelRenameRef.current = false;
        return;
      }
      const title = draftTitle.trim();
      setEditing(false);
      if (title && title !== chat.title) void onRenameChat?.(chat, title);
    };

    const handleShare = () => onShareChat(chat);
    const PinIcon = chat.starred ? PinOff : Pin;
    const ArchiveIcon = chat.archived ? ArchiveX : Archive;

    return (
      <div
        className={cn(
          "group relative flex items-center rounded-xl pl-3 pr-1 transition-colors duration-150",
          "hover:bg-secondary active:bg-secondary",
          editing
            ? "bg-secondary text-foreground"
            : isSelected ? "bg-secondary text-foreground" : "text-muted-foreground",
          menuOpen && !editing && "bg-secondary"
        )}
      >
        {editing ? (
          <input
            ref={renameInputRef}
            aria-label="Rename chat"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            onScroll={updateRenameScrollMask}
            onBlur={saveRename}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter") {
                event.preventDefault();
                renameInputRef.current?.blur();
              } else if (event.key === "Escape") {
                event.preventDefault();
                cancelRenameRef.current = true;
                setEditing(false);
                setDraftTitle(chat.title || "Chat");
                window.setTimeout(() => { cancelRenameRef.current = false; }, 0);
              }
            }}
            className={cn(
              "chat-title-rename relative z-10 h-10 min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 py-0 text-base leading-snug text-foreground outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:ring-0",
              renameScrollMaskClass
            )}
          />
        ) : <button
          type="button"
          aria-current={isSelected ? "page" : undefined}
          onClick={() => {
            onChatSelectRef.current(chat.id);
            if (isOpen && window.innerWidth < 1280) onToggleRef.current();
          }}
          className="group flex h-10 min-w-0 flex-1 cursor-pointer items-center rounded-xl py-0 text-left after:absolute after:inset-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2"
        >
          <OverflowMarquee text={chat.title || "Chat"} className="pr-1 text-base leading-snug" />
        </button>}

        <div
          className={cn(
            "relative flex shrink-0 items-center",
            editing
              ? "hidden"
              : !menuOpen && "xl:hidden xl:group-hover:flex xl:group-[:has(:focus-visible)]:flex"
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="Share" onClick={handleShare} className="inline-flex h-10 w-10 xl:h-8 xl:w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground aria-expanded:text-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground">
                <Upload className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-base">Share</TooltipContent>
          </Tooltip>

          <DropdownMenu modal={false} open={menuOpen} onOpenChange={setMenuOpen}>
            <Tooltip open={menuOpen ? false : undefined}>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label="More" className="inline-flex h-10 w-10 xl:h-8 xl:w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground aria-expanded:text-foreground transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent className="text-base">More</TooltipContent>
            </Tooltip>

            <DropdownMenuContent
              align="end"
              sideOffset={10}
              collisionPadding={8}
              hideWhenDetached
              style={{ width: dockWidth || undefined }}
              className="max-w-[var(--radix-dropdown-menu-content-available-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto p-2 select-none"
            >
              <DropdownMenuItem
                onSelect={() => onToggleStarRef.current(chat.id, !chat.starred)}
                className="gap-2 text-base"
              >
                <PinIcon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                {chat.starred ? "Unpin chat" : "Pin chat"}
              </DropdownMenuItem>
              {onToggleArchive && (
                <DropdownMenuItem
                  onSelect={() => onToggleArchiveRef.current?.(chat.id, !chat.archived)}
                  className="gap-2 text-base"
                >
                  <ArchiveIcon className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                  {chat.archived ? "Unarchive chat" : "Archive chat"}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={handleShare} className="gap-2 text-base">
                <Upload className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                Share chat
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => { setDraftTitle(chat.title || "Chat"); setEditing(true); }} className="gap-2 text-base">
                <Pencil className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                Rename chat
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void copyChatLink(chat.id, "Link copied!")} className="gap-2 text-base">
                <Copy className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                Copy chat
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setChatToDeleteRef.current(chat)}
                className="gap-2 text-base text-red-500 hover:bg-red-500/10 focus:bg-red-500/10 data-[highlighted]:bg-red-500/10"
              >
                <Trash2 className="w-5 h-5 text-red-600 group-hover:text-red-500" />
                Delete chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.chat.id === next.chat.id &&
    prev.chat.title === next.chat.title &&
    prev.chat.starred === next.chat.starred &&
    prev.chat.archived === next.chat.archived &&
    prev.dockWidth === next.dockWidth &&
    prev.onShareChat === next.onShareChat &&
    prev.onRenameChat === next.onRenameChat &&
    prev.isSelected === next.isSelected &&
    prev.isOpen === next.isOpen
);

export function Sidebar({
  user,
  chats,
  currentChatId,
  onChatSelect,
  onNewChat,
  onDeleteChat,
  onToggleStar,
  onToggleArchive,
  onRenameChat,
  searchQuery,
  onSearchChange,
  isOpen,
  onToggle,
  isLoading = false,
  isGuest: isGuestProp,
  onOpenLoginModal,
  onOpenWebSearchModal,
  onOpenAdvancedFeaturesModal,
  onWebSearchHover,
}: SidebarProps) {
  const isGuestMode = isGuestProp !== undefined ? isGuestProp : !user;
  const isAuthenticated = !isGuestMode && Boolean(user);

  const pathname = usePathname();
  const router = useRouter();
  const isNewChat =
    !currentChatId &&
    (pathname === "/c" ||
      pathname === "/gc" ||
      pathname === "/c/" ||
      pathname === "/gc/");
  const { signOut, loading: authLoading } = useAuth();
  // True while the session is still being restored on reload (user not known yet).
  const isAuthLoading = authLoading && !user;
  // Show the profile skeleton at the same time as the chat skeleton
  const showProfileSkeleton = isAuthLoading || (!!user && isLoading);
  const { plan: userPlan } = useSubscription();
  const { theme, setTheme } = useTheme();
  const { setSidebarOpen, dockWidth, setDockWidth, loadChats, setChats } = useSidebarContext();

  const handleRenameChat = useCallback(
    async (chat: Chat, title: string) => {
      if (onRenameChat) {
        await onRenameChat(chat, title);
        return;
      }
      const prevTitle = chat.title;
      setChats((prev) =>
        prev.map((c) => (c.id === chat.id ? { ...c, title } : c))
      );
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
        toast.error("Failed to rename chat");
      }
    },
    [onRenameChat, setChats, loadChats]
  );
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [chatStreamScrolled, setChatStreamScrolled] = useState(false);
  const [chatStreamCanScrollDown, setChatStreamCanScrollDown] = useState(false);
  const chatListRef = useRef<HTMLDivElement>(null);

  const updateChatListScrollBorders = useCallback(
    (target?: HTMLElement | null) => {
      const el = target || chatListRef.current;
      if (!el) return;
      const isScrolled = el.scrollTop > 0;
      const canScrollDown = el.scrollHeight - el.scrollTop - el.clientHeight > 2;
      setChatStreamScrolled(isScrolled);
      setChatStreamCanScrollDown(canScrollDown);
    },
    []
  );

  useEffect(() => {
    const el = chatListRef.current;
    if (!el) return;
    updateChatListScrollBorders(el);
    const ro = new ResizeObserver(() => {
      updateChatListScrollBorders(el);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [chats, isLoading, collapsedSections, searchQuery, isOpen, updateChatListScrollBorders]);

  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [isBorderHovered, setIsBorderHovered] = useState(false);
  const [isEmptySpaceHovered, setIsEmptySpaceHovered] = useState(false);
  const [isCloseBtnHovered, setIsCloseBtnHovered] = useState(false);

  const shouldShowPanelIcon = isAuthenticated
    ? isLogoHovered || (!isOpen && (isBorderHovered || isEmptySpaceHovered))
    : true;

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showReportBugModal, setShowReportBugModal] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<Chat | null>(null);
  const [chatToShare, setChatToShare] = useState<Chat | null>(null);
  const isAnyModalOpen = showLogoutModal || showReportBugModal || !!chatToDelete || !!chatToShare || showSearchModal;
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileAccountMenuOpen, setMobileAccountMenuOpen] = useState(false);
  const [mobileGuestSettingsMenuOpen, setMobileGuestSettingsMenuOpen] = useState(false);
  const [mobileGuestSubView, setMobileGuestSubView] = useState<"main" | "help">("main");
  const [isDownloadHovered, setIsDownloadHovered] = useState(false);
  const [collapsedAccountMenuOpen, setCollapsedAccountMenuOpen] = useState(false);
  const [guestHelpMenuOpen, setGuestHelpMenuOpen] = useState(false);
  const [mobileHelpMenuOpen, setMobileHelpMenuOpen] = useState(false);
  const [railHelpOpen, setRailHelpOpen] = useState(false);
  const [webSearchHoverOpen, setWebSearchHoverOpen] = useState(false);
  const [railWebSearchHoverOpen, setRailWebSearchHoverOpen] = useState(false);
  const [guestPopoverOpen, setGuestPopoverOpen] = useState(false);

  const handleWebSearchHover = (open: boolean) => {
    setWebSearchHoverOpen(open);
    if (open) {
      setGuestPopoverOpen(false);
      onWebSearchHover?.();
    }
  };

  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dockRef.current) return;
    // The dock's content box excludes the sidebar gutters at every breakpoint.
    const ro = new ResizeObserver(([entry]) => {
      setDockWidth(entry.contentRect.width);
    });
    ro.observe(dockRef.current);
    return () => ro.disconnect();
  }, [setDockWidth]);

  const prevSidebarOpenForModalRef = useRef<boolean | null>(null);
  const prevSidebarOpenForSettingsRef = useRef<boolean | null>(null);
  const prevSidebarOpenForLoginRef = useRef<boolean | null>(null);

  const openModalWithSidebarClose = useCallback(
    (openFn: () => void) => {
      if (isOpen) {
        prevSidebarOpenForModalRef.current = true;
        setSidebarOpen(false);
      } else {
        prevSidebarOpenForModalRef.current = false;
      }
      openFn();
    },
    [isOpen, setSidebarOpen]
  );

  const closeModalWithSidebarRestore = useCallback(
    (closeFn?: () => void) => {
      closeFn?.();
      const shouldReopen = prevSidebarOpenForModalRef.current === true;
      if (shouldReopen) {
        requestAnimationFrame(() => {
          setSidebarOpen(true);
        });
      }
      prevSidebarOpenForModalRef.current = null;
    },
    [setSidebarOpen]
  );

  const handleOpenSettings = useCallback(
    (section?: SettingsSection | "root") => {
      setAccountMenuOpen(false);
      setMobileAccountMenuOpen(false);
      setMobileGuestSettingsMenuOpen(false);
      setMobileGuestSubView("main");
      setCollapsedAccountMenuOpen(false);
      setRailHelpOpen(false);
      setGuestHelpMenuOpen(false);
      setMobileHelpMenuOpen(false);
      if (isOpen) {
        prevSidebarOpenForSettingsRef.current = true;
        setSidebarOpen(false);
      }
      openSettings(section);
    },
    [isOpen, setSidebarOpen]
  );

  const handleOpenLoginModal = useCallback(
    (options?: { description?: string; title?: string }) => {
      setGuestPopoverOpen(false);
      setAccountMenuOpen(false);
      setMobileAccountMenuOpen(false);
      setMobileGuestSettingsMenuOpen(false);
      setMobileGuestSubView("main");
      setCollapsedAccountMenuOpen(false);
      setRailHelpOpen(false);
      setGuestHelpMenuOpen(false);
      setMobileHelpMenuOpen(false);
      if (isOpen) {
        prevSidebarOpenForLoginRef.current = true;
        setSidebarOpen(false);
      }
      if (onOpenLoginModal) {
        onOpenLoginModal(options);
      } else if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("closeai-open-login", { detail: options })
        );
      }
    },
    [isOpen, onOpenLoginModal, setSidebarOpen]
  );

  const handleOpenSearchModal = useCallback(() => {
    setAccountMenuOpen(false);
    setMobileAccountMenuOpen(false);
    setMobileGuestSettingsMenuOpen(false);
    setMobileGuestSubView("main");
    setCollapsedAccountMenuOpen(false);
    setRailHelpOpen(false);
    setGuestHelpMenuOpen(false);
    setMobileHelpMenuOpen(false);
    if (!user) {
      handleOpenLoginModal({
        description: "To continue with Search anything",
      });
      return;
    }
    openModalWithSidebarClose(() => setShowSearchModal(true));
  }, [user, handleOpenLoginModal, openModalWithSidebarClose]);

  const handleSearchChatSelect = useCallback(
    (chatId: string) => {
      prevSidebarOpenForModalRef.current = null;
      setShowSearchModal(false);
      onChatSelect(chatId);
      if (typeof window !== "undefined" && window.innerWidth < 1280 && isOpen) {
        onToggle();
      }
    },
    [onChatSelect, isOpen, onToggle]
  );

  const handleOpenLogout = useCallback(() => {
    setAccountMenuOpen(false);
    setMobileAccountMenuOpen(false);
    setMobileGuestSettingsMenuOpen(false);
    setMobileGuestSubView("main");
    setCollapsedAccountMenuOpen(false);
    setRailHelpOpen(false);
    setGuestHelpMenuOpen(false);
    setMobileHelpMenuOpen(false);
    openModalWithSidebarClose(() => setShowLogoutModal(true));
  }, [openModalWithSidebarClose]);

  const handleOpenDeleteModal = useCallback(
    (chat: Chat) => {
      openModalWithSidebarClose(() => setChatToDelete(chat));
    },
    [openModalWithSidebarClose]
  );

  const handleOpenShareModal = useCallback(
    (chat: Chat) => {
      openModalWithSidebarClose(() => setChatToShare(chat));
    },
    [openModalWithSidebarClose]
  );

  const handleOpenReportBug = useCallback(() => {
    setAccountMenuOpen(false);
    setMobileAccountMenuOpen(false);
    setMobileGuestSettingsMenuOpen(false);
    setMobileGuestSubView("main");
    setCollapsedAccountMenuOpen(false);
    setRailHelpOpen(false);
    setGuestHelpMenuOpen(false);
    setMobileHelpMenuOpen(false);
    setAccountSubView("main");
    openModalWithSidebarClose(() => setShowReportBugModal(true));
  }, [openModalWithSidebarClose]);

  const handleOpenAddAccount = useCallback(() => {
    setAccountMenuOpen(false);
    setMobileAccountMenuOpen(false);
    setMobileGuestSettingsMenuOpen(false);
    setMobileGuestSubView("main");
    setCollapsedAccountMenuOpen(false);
    setRailHelpOpen(false);
    setGuestHelpMenuOpen(false);
    setMobileHelpMenuOpen(false);
    setAccountSubView("main");
    handleOpenLoginModal();
  }, [handleOpenLoginModal]);

  const handleLogoutConfirm = useCallback(async () => {
    try {
      prevSidebarOpenForModalRef.current = null;
      await signOut('/');
    } catch (e) {
      console.error(e);
      setShowLogoutModal(false);
    }
  }, [signOut]);

  useEffect(() => {
    const handleHashChange = () => {
      const isSettings = isSettingsHash(window.location.hash);
      if (isSettings) {
        if (isOpen) {
          prevSidebarOpenForSettingsRef.current = true;
          setSidebarOpen(false);
        }
      } else {
        if (prevSidebarOpenForSettingsRef.current === true) {
          requestAnimationFrame(() => {
            setSidebarOpen(true);
          });
        }
        prevSidebarOpenForSettingsRef.current = null;
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [isOpen, setSidebarOpen]);

  useEffect(() => {
    const handleLoginClosed = () => {
      if (prevSidebarOpenForLoginRef.current === true) {
        requestAnimationFrame(() => {
          setSidebarOpen(true);
        });
      }
      prevSidebarOpenForLoginRef.current = null;
    };
    window.addEventListener("closeai-close-login", handleLoginClosed);
    return () =>
      window.removeEventListener("closeai-close-login", handleLoginClosed);
  }, [setSidebarOpen]);

  useEffect(() => {
    setWebSearchHoverOpen(false);
    setRailWebSearchHoverOpen(false);
    setIsLogoHovered(false);
    setIsBorderHovered(false);
    setIsEmptySpaceHovered(false);
    if (!isOpen) {
      setProductMenuOpen(false);
      setGuestPopoverOpen(false);
      setAccountMenuOpen(false);
      setMobileHelpMenuOpen(false);
      setMobileAccountMenuOpen(false);
      setMobileGuestSettingsMenuOpen(false);
      setMobileGuestSubView("main");
    }
  }, [isOpen]);

  // Close sidebar drawer on Escape key (matching FilesDrawer behavior)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        if (isAnyModalOpen) return;
        onToggle();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isAnyModalOpen, onToggle]);

  useEffect(() => {
    const handleOpen = () => handleOpenReportBug();
    window.addEventListener("open-report-bug-modal", handleOpen);
    return () => window.removeEventListener("open-report-bug-modal", handleOpen);
  }, [isOpen, onToggle]);

  const toggleSection = (group: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [group]: !prev[group],
    }));
  };

  const filteredChats = chats.filter((chat) =>
    chat.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedChats = groupChats(filteredChats);
  const displayName =
    user?.user_metadata?.name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "User";
  const planDisplay = formatPlanLabel(userPlan);
  const username =
    user?.user_metadata?.username?.trim() ||
    user?.user_metadata?.user_name?.trim() ||
    user?.email?.split("@")[0] ||
    "user";
  const userEmail = user?.email || (user ? "" : "Not signed in");
  const avatarUrl =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  const [accountSubView, setAccountSubView] = useState<
    "main" | "theme" | "help" | "accounts"
  >("main");
  const [isMobileScreen, setIsMobileScreen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 1280;
    }
    return false;
  });
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { offset, backdropOpacity, bind } = useSwipeDismiss({
    direction: "left",
    enabled: mounted && isMobileScreen && isOpen,
    panelRef,
    onRelease: ({ shouldDismiss }) => {
      if (shouldDismiss) setSidebarOpen(false);
    },
  });

  const handleNewChatAction = useCallback(() => {
    onNewChat();
    if (isGuestMode) {
      setSidebarOpen(false);
    } else if (
      isOpen &&
      typeof window !== "undefined" &&
      window.innerWidth < 1280
    ) {
      setSidebarOpen(false);
    }
  }, [onNewChat, isGuestMode, isOpen, setSidebarOpen]);

  useEffect(() => {
    setIsMobileScreen(window.innerWidth < 1280);
    setMounted(true);

    const checkMobile = () => {
      const isMob = window.innerWidth < 1280;
      setIsMobileScreen(isMob);
      if (isMob) {
        setAccountMenuOpen(false);
        setGuestHelpMenuOpen(false);
      } else {
        setMobileAccountMenuOpen(false);
        setMobileHelpMenuOpen(false);
        setMobileGuestSettingsMenuOpen(false);
        setMobileGuestSubView("main");
      }
    };
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const renderHelpMenuItems = () => (
    <div className="space-y-0.5 p-0.5">
      <SupportMenuItems
        className="flex items-center gap-2 px-3 py-2 text-base rounded-xl font-normal cursor-pointer text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left group"
      />

      {/* <DropdownMenuItem asChild>
        <Link
          href="/company/blogs"
          className="flex items-center gap-2 px-3 py-2 text-base rounded-xl font-normal cursor-pointer text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left group"
        >
          <PenLine className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
          <span>Release notes</span>
        </Link>
      </DropdownMenuItem> */}

      <DropdownMenuItem
        asChild
        onSelect={(e) => e.preventDefault()}
        className="!cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
      >
        <div className="flex items-center gap-2 px-3 py-2 text-base rounded-xl font-normal text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left group">
          <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground !cursor-not-allowed" />
          <AnimatedComingSoonText
            label="Download app"
            comingSoonText="Coming soon"
            className="!cursor-not-allowed"
          />
        </div>
      </DropdownMenuItem>

      <DropdownMenuSeparator className={cn("my-1 bg-neutral-200", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />

      <DropdownMenuItem asChild>
        <Link
          href="/policy/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between px-3 py-2 cursor-pointer rounded-xl text-base font-normal text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left"
        >
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
            <span>Terms of Use</span>
          </div>
          <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
        </Link>
      </DropdownMenuItem>

      <DropdownMenuItem asChild>
        <Link
          href="/policy/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between px-3 py-2 cursor-pointer rounded-xl text-base font-normal text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left"
        >
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
            <span>Privacy Policy</span>
          </div>
          <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
        </Link>
      </DropdownMenuItem>

      <DropdownMenuSeparator className={cn("my-1 bg-neutral-200", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />

      <DropdownMenuItem
        onClick={handleOpenReportBug}
        className="group flex items-center justify-between px-3 py-2 cursor-pointer rounded-xl text-base font-normal text-foreground hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] data-[highlighted]:bg-secondary dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040]/80 transition-colors outline-none whitespace-nowrap text-left"
      >
        <div className="flex items-center gap-2">
          <Bug className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
          <span>Report a bug</span>
        </div>
      </DropdownMenuItem>
    </div>
  );

  const renderWebSearchHoverCardContent = (
    closeCard: () => void,
    side: "bottom" | "right" = "bottom"
  ) => (
    <HoverCardContent
      side={side}
      align="start"
      sideOffset={side === "bottom" ? 5 : 20}
      collisionPadding={9}
      className="w-[calc(100vw-2rem)] sm:w-[350px] max-w-[350px] max-h-[var(--radix-hover-card-content-available-height)] p-0 rounded-[25px] sm:rounded-3xl bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 overflow-x-hidden overflow-y-auto text-left z-[9999] select-none transition-none animate-none duration-0 !transition-none !animate-none"
    >
      {/* Search Simple Sky Blue & Soft Lilac Gradient Banner with DiceBear Glass SVG */}
      <div className="h-32 w-full relative overflow-hidden bg-gradient-to-tr from-[#ebb8f7] via-[#5bb5f8] via-25% to-[#72ccfd]" />
      <div className="p-4">
        <h4 className="text-[15.5px] font-semibold text-foreground dark:text-white tracking-tight leading-snug">
          Search the web
        </h4>
        <p className="text-base text-muted-foreground mt-1.5 leading-relaxed">
          Log in to search the web, synthesize multiple sources, plus get up-to-date
          answers and more.
        </p>
        <div className="flex items-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              closeCard();
              (handleOpenLoginModal || onOpenWebSearchModal)?.({
                description: isMobileScreen
                  ? "To continue with Search"
                  : "To continue with Web search",
              });
            }}
            className="h-10 px-4 rounded-full hover:bg-secondary text-card-foreground border border-border/80 dark:border-white/10 bg-white dark:bg-[#303030] dark:hover:bg-[#404040] text-base font-normal transition-colors cursor-pointer flex items-center justify-center text-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
          >
            Log in
          </button>

          <button
            type="button"
            onClick={() => {
              closeCard();
              (handleOpenLoginModal || onOpenWebSearchModal)?.({
                description: isMobileScreen
                  ? "To continue with Search"
                  : "To continue with Web search",
              });
            }}
            className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer flex items-center justify-center text-center outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
          >
            Sign up for free
          </button>
        </div>
      </div>
    </HoverCardContent>
  );

  /**
   * Account Popover Menu Items (Responsive: Flyout on Desktop, In-Place on Mobile)
   */
  const renderAccountMenuItems = () => {
    // Mobile In-Place Subviews
    if (isMobileScreen && accountSubView === "help") {
      return (
        <div className="space-y-1 p-0.5">
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              setAccountSubView("main");
            }}
            className="group flex items-center gap-2 px-2 py-2 text-base font-medium text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary rounded-xl cursor-pointer w-full text-left transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-foreground stroke-[2]" />
            <span>Help Center</span>
          </button>
          <div className={cn("h-[1px] bg-neutral-200 my-1", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />
          <SupportMenuItems
            onClick={() => {
              setAccountMenuOpen(false);
              if (isOpen && typeof window !== "undefined" && window.innerWidth < 1280) {
                onToggle();
              }
            }}
            className="group flex items-center gap-2 px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none cursor-pointer"
          />
          {/* <DropdownMenuItem asChild>
            <Link
              href="/company/blogs"
              onClick={() => {
                setAccountMenuOpen(false);
                if (isOpen && typeof window !== "undefined" && window.innerWidth < 1280) {
                  onToggle();
                }
              }}
              className="group flex items-center gap-2 px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none cursor-pointer"
            >
              <PenLine className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              <span>Release notes</span>
            </Link>
          </DropdownMenuItem> */}
          <DropdownMenuItem
            asChild
            onSelect={(e) => e.preventDefault()}
            className="!cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
          >
            <div className="group w-full flex items-center gap-2 px-2 py-2 rounded-xl text-base font-normal transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none whitespace-nowrap text-left !cursor-not-allowed [&_*]:!cursor-not-allowed select-none text-foreground hover:bg-secondary dark:hover:bg-[#404040]">
              <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground !cursor-not-allowed" />
              <AnimatedComingSoonText
                label="Download app"
                comingSoonText="Coming soon"
                className="!cursor-not-allowed"
              />
            </div>
          </DropdownMenuItem>
          <div className={cn("h-[1px] bg-neutral-200 my-1", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />
          <DropdownMenuItem asChild>
            <Link
              href="/policy/terms"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAccountMenuOpen(false)}
              className="group flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                <span>Terms of Use</span>
              </div>
              <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href="/policy/privacy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAccountMenuOpen(false)}
              className="group flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                <span>Privacy Policy</span>
              </div>
              <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
            </Link>
          </DropdownMenuItem>
          <div className={cn("h-[1px] bg-neutral-200 my-1", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />
          <DropdownMenuItem
            onClick={handleOpenReportBug}
            className="group flex items-center justify-between px-3 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none w-full text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              <span>Report a bug</span>
            </div>
          </DropdownMenuItem>
        </div>
      );
    }

    if (isMobileScreen && accountSubView === "accounts") {
      return (
        <div className="space-y-1 p-0.5">
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              setAccountSubView("main");
            }}
            className="group flex items-center gap-2 px-2 py-2 text-base font-medium text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary rounded-xl cursor-pointer w-full text-left transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-foreground stroke-[2]" />
            <span>Accounts</span>
          </button>
          <div className={cn("h-[1px] bg-neutral-200 my-1", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />
          <div data-account-row className="group flex items-center justify-between px-2 py-2 rounded-xl bg-secondary">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Avatar className="w-8 h-8 rounded-full border border-border shrink-0">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="text-base font-semibold bg-secondary text-foreground">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-base font-medium truncate text-foreground leading-tight pt-0.5">
                  {displayName}
                </p>
                <p
                  className="text-sm text-muted-foreground leading-tight"
                  suppressHydrationWarning
                >
                  <OverflowMarquee text={userEmail} className="pr-1" />
                </p>
              </div>
            </div>
            <Check className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-2" />
          </div>
          <div className={cn("h-[1px] bg-neutral-200 my-1", isGuestMode ? "dark:bg-[#404040]" : "dark:bg-[#202020]")} />
          <button
            type="button"
            onClick={handleOpenAddAccount}
            className="group w-full flex items-center gap-2 px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <Plus className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span>Add account</span>
          </button>
        </div>
      );
    }

    // Default Main View (Desktop uses DropdownMenuSub, Mobile uses Clickable Rows)
    return (
      <>
        {/* Account Info Button */}
        {isMobileScreen ? (
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              setAccountSubView("accounts");
            }}
            className="group w-full flex items-center gap-2 px-2 py-2 rounded-xl [@media(hover:hover)]:hover:bg-secondary active:bg-secondary text-left transition-colors cursor-pointer outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <Avatar className="w-8 h-8 rounded-full border border-border shrink-0">
              <AvatarImage src={avatarUrl} />
              <AvatarFallback className="text-base font-semibold bg-secondary text-foreground">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-base font-medium truncate text-foreground leading-tight">
                {displayName}
              </p>
              <p
                className="text-sm text-muted-foreground leading-tight truncate"
                suppressHydrationWarning
              >
                {planDisplay}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground ml-auto shrink-0" />
          </button>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-2 text-base rounded-xl cursor-pointer">
              <Avatar className="w-8 h-8 rounded-full border border-border shrink-0">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="text-base font-semibold bg-secondary text-foreground">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-base font-medium truncate text-foreground leading-tight">
                  {displayName}
                </p>
                <p
                  className="text-sm text-muted-foreground leading-tight truncate"
                  suppressHydrationWarning
                >
                  {planDisplay}
                </p>
              </div>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent
              sideOffset={ACCOUNT_SUBMENU_OFFSET}
              alignOffset={-71}
              className="w-64 max-w-[calc(100vw-24px)] p-2 bg-white dark:bg-[#101010] border border-border/80"
            >
              <DropdownMenuItem data-account-row className="flex items-center justify-between px-2 py-2 rounded-xl cursor-pointer">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Avatar className="w-8 h-8 rounded-full border border-border shrink-0">
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback className="text-base font-semibold bg-secondary text-foreground">
                      {displayName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-base font-medium truncate text-foreground leading-tight pt-0.5">
                      {displayName}
                    </p>
                    <p
                      className="text-sm text-muted-foreground leading-tight"
                      suppressHydrationWarning
                    >
                      <OverflowMarquee text={userEmail} className="pr-1" />
                    </p>
                  </div>
                </div>
                <Check className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-2" />
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleOpenAddAccount}
                className="flex items-center gap-2 px-2 py-2 cursor-pointer rounded-xl text-base"
              >
                <Plus className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                <span>Add account</span>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}

        <DropdownMenuSeparator />

        {/* Upgrade plan */}
        <DropdownMenuItem
          onClick={() => handleOpenSettings("plans")}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-base cursor-pointer"
        >
          <CreditCard className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Plans</span>
        </DropdownMenuItem>

        {/* Data */}
        <DropdownMenuItem
          onClick={() => handleOpenSettings("data")}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-base cursor-pointer"
        >
          <Database className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Data</span>
        </DropdownMenuItem>

        {/* Profile */}
        <DropdownMenuItem
          onClick={() => {
            setAccountMenuOpen(false);
            setMobileAccountMenuOpen(false);
            setCollapsedAccountMenuOpen(false);
            if (isMobileScreen) {
              setSidebarOpen(false);
            }
            const profileUrl = username
              ? `/u/@${encodeURIComponent(username)}`
              : "/profile";
            router.push(profileUrl);
          }}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-base cursor-pointer"
        >
          <UserIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Profile</span>
        </DropdownMenuItem>

        {/* Settings */}
        <DropdownMenuItem
          onClick={() =>
            handleOpenSettings(isMobileScreen ? undefined : "general")
          }
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-base cursor-pointer"
        >
          <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Settings</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Help Button / Dropdown */}
        {isMobileScreen ? (
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              setAccountSubView("help");
            }}
            className="group w-full flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <div className="flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              <span>Help Center</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          </button>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-2 text-base rounded-xl cursor-pointer">
              <LifeBuoy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              <span>Help Center</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent
              sideOffset={ACCOUNT_SUBMENU_OFFSET}
              alignOffset={-239}
              className="w-64 max-w-[calc(100vw-24px)] p-2 bg-white dark:bg-[#101010] border border-border/80"
            >
              <SupportMenuItems
                className="flex items-center gap-2 px-2 py-2 cursor-pointer rounded-xl text-base"
              />
              {/* <DropdownMenuItem asChild>
                <Link
                  href="/company/blogs"
                  className="flex items-center gap-2 px-2 py-2 cursor-pointer rounded-xl text-base"
                >
                  <PenLine className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                  <span>Release notes</span>
                </Link>
              </DropdownMenuItem> */}
              <DropdownMenuItem
                onSelect={(e) => e.preventDefault()}
                className="flex items-center gap-2 px-2 py-2 rounded-xl text-base font-normal transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none whitespace-nowrap text-left !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60 select-none text-foreground hover:bg-secondary dark:hover:bg-[#404040]"
              >
                <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 !cursor-not-allowed" />
                <AnimatedComingSoonText
                  label="Download app"
                  comingSoonText="Coming soon"
                  className="!cursor-not-allowed"
                />
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  href="/policy/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-2 py-2 cursor-pointer rounded-xl text-base text-foreground"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    <span>Terms of Use</span>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  href="/policy/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-2 py-2 cursor-pointer rounded-xl text-base text-foreground"
                >
                  <div className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    <span>Privacy Policy</span>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleOpenReportBug}
                className="group flex items-center justify-between px-2 py-2 cursor-pointer rounded-xl text-base text-foreground"
              >
                <div className="flex items-center gap-2">
                  <Bug className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                  <span>Report a bug</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}

        {/* Log out */}
        <DropdownMenuItem
          onClick={handleOpenLogout}
          className="flex items-center gap-2 px-2 py-2 cursor-pointer rounded-xl text-base"
        >
          <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Log out</span>
        </DropdownMenuItem>
      </>
    );
  };

  /**
   * Guest Settings Dropdown Menu Items (for Small Screen Devices)
   */
  const renderGuestSettingsMenuItems = () => {
    if (isMobileScreen && mobileGuestSubView === "help") {
      return (
        <div className="space-y-1 p-0.5">
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              setMobileGuestSubView("main");
            }}
            className="group flex items-center gap-2 px-2 py-2 text-base font-medium text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] rounded-xl cursor-pointer w-full text-left transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
          >
            <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-foreground stroke-[2]" />
            <span>Help Center</span>
          </button>
          <div className="h-[1px] bg-neutral-200 dark:bg-[#404040] my-1" />
          <SupportMenuItems
            onClick={() => {
              setMobileGuestSettingsMenuOpen(false);
              if (isOpen && typeof window !== "undefined" && window.innerWidth < 1280) {
                onToggle();
              }
            }}
            className="group flex items-center gap-2 px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] transition-colors outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
          />
          {/* <DropdownMenuItem asChild>
            <Link
              href="/company/blogs"
              onClick={() => {
                setMobileGuestSettingsMenuOpen(false);
                if (isOpen && typeof window !== "undefined" && window.innerWidth < 1280) {
                  onToggle();
                }
              }}
              className="group flex items-center gap-2 px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] transition-colors outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
            >
              <PenLine className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              <span>Release notes</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            onSelect={(e) => e.preventDefault()}
            className="!cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
          >
            <div className="group w-full flex items-center gap-2 px-2 py-2 rounded-xl text-base font-normal transition-colors outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none whitespace-nowrap text-left !cursor-not-allowed [&_*]:!cursor-not-allowed select-none text-foreground hover:bg-secondary dark:hover:bg-[#404040]">
              <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground !cursor-not-allowed" />
              <AnimatedComingSoonText
                label="Download app"
                comingSoonText="Coming soon"
                className="!cursor-not-allowed"
              />
            </div>
          </DropdownMenuItem> */}
          <DropdownMenuItem asChild>
            <Link
              href="/policy/terms"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileGuestSettingsMenuOpen(false)}
              className="group flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] transition-colors outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                <span>Terms of Use</span>
              </div>
              <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
            </Link>
          </DropdownMenuItem>
          <div className="h-[1px] bg-neutral-200 dark:bg-[#404040] my-1" />
          <DropdownMenuItem asChild>
            <Link
              href="/policy/privacy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileGuestSettingsMenuOpen(false)}
              className="group flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] transition-colors outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                <span>Privacy Policy</span>
              </div>
              <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 ml-auto transition-all duration-150 opacity-100 xl:opacity-0 xl:group-hover:opacity-100" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setMobileGuestSettingsMenuOpen(false);
              handleOpenReportBug();
            }}
            className="group flex items-center justify-between px-3 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] active:bg-secondary dark:active:bg-[#404040] transition-colors outline-none focus:outline-none focus-visible:outline-none w-full text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Bug className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              <span>Report a bug</span>
            </div>
          </DropdownMenuItem>
        </div>
      );
    }

    return (
      <div className="space-y-0.5 p-0.5">
        {/* Plans */}
        <DropdownMenuItem asChild>
          <Link
            href="/product/plans"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setMobileGuestSettingsMenuOpen(false);
              if (
                isOpen &&
                typeof window !== "undefined" &&
                window.innerWidth < 1280
              ) {
                onToggle();
              }
            }}
            className="flex items-center justify-between px-2 py-2 rounded-xl text-base cursor-pointer text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] dark:active:bg-[#404040] transition-colors outline-none focus:outline-none"
          >
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              <span>Plans</span>
            </div>
            <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 opacity-100" />
          </Link>
        </DropdownMenuItem>

        {/* Help Button / Dropdown */}
        <button
          type="button"
          onClick={(e) => {
            (e.currentTarget as HTMLElement)?.blur();
            setMobileGuestSubView("help");
          }}
          className="group w-full flex items-center justify-between px-2 py-2 rounded-xl text-base text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary dark:hover:bg-[#404040] dark:active:bg-[#404040] transition-colors cursor-pointer outline-none focus:outline-none focus:bg-transparent focus-visible:outline-none"
        >
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            <span>Help Center</span>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
        </button>

        <div className="h-[1px] bg-neutral-200 dark:bg-[#404040] my-1 -mx-1.5" />

        {/* Settings */}
        <DropdownMenuItem
          onClick={() => {
            setMobileGuestSettingsMenuOpen(false);
            handleOpenSettings(isMobileScreen ? undefined : "general");
          }}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-base cursor-pointer text-foreground [@media(hover:hover)]:hover:bg-secondary active:bg-secondary dark:hover:bg-[#404040] dark:focus:bg-[#404040] dark:data-[highlighted]:bg-[#404040] dark:active:bg-[#404040] transition-colors outline-none focus:outline-none"
        >
          <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          <span>Settings</span>
        </DropdownMenuItem>
      </div>
    );
  };

  const renderChatItem = (chat: Chat) => (
    <SidebarChatItem
      key={chat.id}
      chat={chat}
      dockWidth={dockWidth}
      isSelected={currentChatId === chat.id}
      onChatSelect={onChatSelect}
      isOpen={isOpen}
      onToggle={onToggle}
      onToggleStar={onToggleStar}
      onToggleArchive={onToggleArchive}
      setChatToDelete={handleOpenDeleteModal}
      onShareChat={handleOpenShareModal}
      onRenameChat={handleRenameChat}
    />
  );

  const renderAvatarContent = () => (
    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-secondary flex items-center justify-center select-none">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-full h-full object-cover select-none"
          loading="eager"
          decoding="sync"
        />
      ) : (
        <span className="text-base font-semibold text-foreground select-none">
          {displayName.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile overlay backdrop */}
      <motion.div
        style={{ opacity: mounted && isMobileScreen ? backdropOpacity : 0 }}
        className={cn(
          "fixed inset-0 z-40 bg-black/60 xl:hidden",
          isOpen && mounted ? "pointer-events-auto" : "pointer-events-none"
        )}
        onClick={onToggle}
      />

      {/* Main Sidebar (Expands smoothly from 50px to 250px on Desktop, slides over on Mobile) */}
      <motion.aside
        ref={panelRef}
        suppressHydrationWarning
        {...bind}
        style={{ x: offset }}
        initial={false}
        animate={{ x: isMobileScreen && !isOpen ? "-100%" : "0%" }}
        transition={isMobileScreen && !reduceMotion ? SWIPE_SETTLE : { duration: 0 }}
        className={cn(
          "h-[100dvh] max-h-[100dvh] bg-sidebar border-r border-border/80 dark:border-white/10 flex flex-col shrink-0 select-none overflow-hidden relative group/sidebar",
          isGuestMode && "max-xl:bg-white dark:max-xl:bg-[#303030]",
          mounted &&
            "xl:transition-[width] xl:duration-300 xl:ease-in-out xl:will-change-[width]",
          // Small screens: always a fixed drawer (never `hidden`) so it can slide out.
          // xl and up: normal in-flow sidebar (60px rail / 250px open), same as before.
          "fixed xl:relative inset-y-0 left-0 w-[75%] max-w-[75%] sm:w-[250px] sm:max-w-[250px] max-xl:[touch-action:pan-y_pinch-zoom]",
          isOpen ? "z-50 xl:z-20" : "max-xl:z-50 xl:w-[60px]",
          // Before mount, hide mobile drawer completely so it never flashes, overlaps, or sits at 0 on reload
          !mounted && "max-xl:hidden"
        )}
      >
        {/* Full-height border resize/toggle handle (desktop only) */}
        <div
          onClick={(e) => {
            if (isAuthenticated && !isMobileScreen) {
              (e.currentTarget as HTMLElement)?.blur();
              setIsBorderHovered(false);
              setIsLogoHovered(false);
              setIsEmptySpaceHovered(false);
              onToggle();
            }
          }}
          onMouseEnter={() => {
            if (isAuthenticated && !isOpen) {
              setIsBorderHovered(true);
            }
          }}
          onMouseLeave={() => {
            if (isAuthenticated) {
              setIsBorderHovered(false);
            }
          }}
          style={isAuthenticated ? { cursor: "ew-resize" } : undefined}
          className={cn(
            "absolute -right-[3px] top-0 bottom-0 w-[6px] z-30 max-xl:hidden",
            isAuthenticated
              ? "cursor-ew-resize !cursor-ew-resize"
              : "pointer-events-none cursor-default"
          )}
        />

        {/* Keep one desktop avatar centered in the rail while the sidebar expands. */}
        {user && !showProfileSkeleton && (
          <div
            suppressHydrationWarning
            className="pointer-events-none absolute bottom-[max(env(safe-area-inset-bottom),0.5rem)] left-0 z-30 hidden h-12 w-[60px] select-none items-center justify-center xl:flex"
          >
            {renderAvatarContent()}
          </div>
        )}

        {/* Middle Navigation & Chats Area */}
        <div className="w-full h-full relative overflow-hidden flex-1">
          {/* Collapsed Rail Body (60px) */}
          <div
            data-sidebar-rail
            suppressHydrationWarning
            className={cn(
              "w-[60px] h-full flex flex-col items-center shrink-0 absolute top-0 left-0 z-10 max-xl:hidden",
              !isOpen
                ? "pointer-events-auto visible"
                : "pointer-events-none invisible"
            )}
            aria-hidden={isOpen}
            onMouseLeave={() => {
              setIsLogoHovered(false);
              setIsBorderHovered(false);
              setIsEmptySpaceHovered(false);
            }}
          >
            <div className="flex flex-col items-center relative z-20">
              {/* Brand Emblem / Expand (h-12 sm:h-16 container matching header h-12 sm:h-16) */}
              <div className="w-[60px] h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] flex items-center justify-center shrink-0">
                <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={(e) => {
                        (e.currentTarget as HTMLElement)?.blur();
                        setIsLogoHovered(false);
                        setIsBorderHovered(false);
                        setIsEmptySpaceHovered(false);
                        onToggle();
                      }}
                      onMouseEnter={() => setIsLogoHovered(true)}
                      onMouseLeave={() => setIsLogoHovered(false)}
                      onBlur={() => setIsLogoHovered(false)}
                      style={{ cursor: isAuthenticated ? "ew-resize" : "pointer" }}
                      className={cn(
                        "group w-10 h-10 rounded-full flex items-center justify-center text-foreground hover:bg-secondary border border-border/80 dark:border-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                        isAuthenticated
                          ? "!cursor-ew-resize [&_*]:!cursor-ew-resize"
                          : "cursor-pointer [&_*]:cursor-pointer"
                      )}
                      aria-label="Open sidebar"
                    >
                      {isAuthenticated && !shouldShowPanelIcon ? (
                        <CloseAIIcon
                          size={25}
                          className="w-5 h-5 hover:opacity-90 transition-colors"
                        />
                      ) : (
                        <PanelRight
                          className={cn(
                            "w-5 h-5 pointer-events-none transition-colors",
                            isBorderHovered || isEmptySpaceHovered
                              ? "text-foreground"
                              : "text-muted-foreground group-hover:text-foreground"
                          )}
                        />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    sideOffset={10}
                    className="text-base"
                  >
                    Open sidebar
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Rail Navigation Items */}
              <div className="flex flex-col items-center gap-1.5 pt-1">
                {/* New chat button */}
                <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => {
                        handleNewChatAction();
                      }}
                      aria-label="New chat"
                      aria-current={isNewChat ? "page" : undefined}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                        isNewChat && "bg-secondary"
                      )}
                    >
                      <SquarePen className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    sideOffset={10}
                    className="text-base"
                  >
                    New chat
                  </TooltipContent>
                </Tooltip>

                {/* Search anything */}
                {/* <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      tabIndex={isOpen ? -1 : 0}
                      onClick={() => {
                        handleOpenSearchModal();
                      }}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      aria-label="Search anything"
                    >
                      <Search className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    sideOffset={10}
                    className="text-base"
                  >
                    Search anything
                  </TooltipContent>
                </Tooltip> */}

                {user ? (
                  <>
                    {/* Pinned Shortcut */}
                    {/* <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={onToggle}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                          aria-label="Pinned chats"
                        >
                          <Pin className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Pinned chats
                      </TooltipContent>
                    </Tooltip> */}

                    {/* Archived Shortcut */}
                    {/* <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={onToggle}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                          aria-label="Archived chats"
                        >
                          <Archive className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Archived chats
                      </TooltipContent>
                    </Tooltip> */}

                    {/* Create images shortcut */}
                    <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          tabIndex={isOpen ? -1 : 0}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
                          aria-label="Create images"
                        >
                          <ImageIcon className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Create images
                      </TooltipContent>
                    </Tooltip>

                    {/* Web search shortcut */}
                    <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          tabIndex={isOpen ? -1 : 0}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
                          aria-label="Web search"
                        >
                          <Globe className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Web search
                      </TooltipContent>
                    </Tooltip>
                  </>
                ) : (
                  <>
                    {/* Create images */}
                    <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => {
                            handleOpenLoginModal({
                              description: "To continue with Create images",
                            });
                          }}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                          aria-label="Create images"
                        >
                          <ImageIcon className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Create images
                      </TooltipContent>
                    </Tooltip>

                    {/* Web search */}
                    <HoverCard
                      open={railWebSearchHoverOpen}
                      onOpenChange={(open) => {
                        setRailWebSearchHoverOpen(open);
                        if (open) {
                          onWebSearchHover?.();
                        }
                      }}
                      openDelay={100}
                      closeDelay={300}
                    >
                      <HoverCardTrigger asChild>
                        <button
                          type="button"
                          onMouseEnter={() => {
                            onWebSearchHover?.();
                          }}
                          onClick={() => {
                            handleOpenSearchModal();
                            setRailWebSearchHoverOpen(false);
                            (handleOpenLoginModal || onOpenWebSearchModal)?.({ description: "To continue with Web search" });
                          }}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary data-[state=open]:text-foreground data-[state=open]:bg-secondary dark:data-[state=open]:bg-[#404040] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                          aria-label="Web search"
                        >
                          <Globe className="w-5 h-5" />
                        </button>
                      </HoverCardTrigger>
                      {renderWebSearchHoverCardContent(
                        () => setRailWebSearchHoverOpen(false),
                        "bottom"
                      )}
                    </HoverCard>
                  </>
                )}
              </div>
            </div>

            {/* Middle Empty Space in Collapsed Rail (Expandable for authenticated users) */}
            <div
              data-sidebar-rail-empty
              onClick={(e) => {
                if (isAuthenticated) {
                  (e.currentTarget as HTMLElement)?.blur();
                  setIsEmptySpaceHovered(false);
                  setIsLogoHovered(false);
                  setIsBorderHovered(false);
                  onToggle();
                }
              }}
              onMouseEnter={() => {
                if (isAuthenticated) {
                  setIsEmptySpaceHovered(true);
                }
              }}
              onMouseLeave={() => {
                if (isAuthenticated) {
                  setIsEmptySpaceHovered(false);
                }
              }}
              style={isAuthenticated ? { cursor: "ew-resize" } : undefined}
              className={cn(
                "w-full flex-1 min-h-0 select-none relative z-10",
                isAuthenticated
                  ? "cursor-ew-resize !cursor-ew-resize"
                  : "cursor-default pointer-events-none"
              )}
              aria-hidden="true"
            />

            {/* Rail Bottom Dock (mt-auto) */}
            <div className="mt-auto w-full pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 flex flex-col items-center gap-2 relative z-20">
              {isAuthLoading ? (
                <div className="w-12 h-12 flex items-center justify-center animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-secondary dark:bg-neutral-800/80" />
                </div>
              ) : user ? (
                <>
                  {/* Collapsed View Download Button */}
                  {/* <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          toast.info("App coming soon");
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors select-none text-muted-foreground bg-transparent hover:bg-secondary active:bg-secondaryhover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                        aria-label="Download app"
                      >
                        <Store className="w-5 h-5 shrink-0" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={10}
                      className="text-base"
                    >
                      Download app
                    </TooltipContent>
                  </Tooltip> */}

                  {/* Collapsed Avatar Trigger */}
                  <DropdownMenu
                    modal={false}
                    open={collapsedAccountMenuOpen}
                    onOpenChange={(open) => {
                      setCollapsedAccountMenuOpen(open);
                      if (!open) setAccountSubView("main");
                    }}
                  >
                    <Tooltip open={isOpen || collapsedAccountMenuOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "w-12 h-12 rounded-full flex items-center justify-center profile-hover-bg transition-colors cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                              collapsedAccountMenuOpen && "profile-hover-bg-active"
                            )}
                            aria-label="Account menu"
                          >
                            {showProfileSkeleton ? (
                              <div className="w-8 h-8 rounded-full bg-secondary dark:bg-neutral-800/80 animate-pulse" />
                            ) : (
                              <div className="relative z-50 shrink-0 opacity-0">
                                {renderAvatarContent()}
                              </div>
                            )}
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      {/* The centered 48px account button extends 4px past the 40px rail buttons. */}
                      <TooltipContent
                        side="right"
                        sideOffset={10 - 4}
                        className="text-base"
                      >
                        {displayName}
                      </TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent
                      side="right"
                      align="end"
                      sideOffset={railMenuOffset(48)}
                      className="w-64 max-w-[calc(100vw-24px)] rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#101010] border border-border/80 outline-none focus:outline-none ring-0"
                    >
                      {renderAccountMenuItems()}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  {/* Rail Plans */}
                  <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                    <TooltipTrigger asChild>
                      <Link
                        href="/product/plans"
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen ? -1 : 0}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                        aria-label="Plans"
                      >
                        <CreditCard className="w-5 h-5 shrink-0" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={10}
                      className="text-base"
                    >
                      Plans
                    </TooltipContent>
                  </Tooltip>

                  {/* Rail Help (Middle) */}
                  <DropdownMenu
                    modal={false}
                    open={railHelpOpen}
                    onOpenChange={setRailHelpOpen}
                  >
                    <Tooltip open={isOpen || railHelpOpen || isAnyModalOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            tabIndex={isOpen ? -1 : 0}
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                              "text-muted-foreground hover:text-foreground hover:bg-secondary",
                              railHelpOpen && "bg-secondary text-foreground"
                            )}
                            aria-label="Help Center"
                          >
                            <LifeBuoy className="w-5 h-5 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        className="text-base"
                      >
                        Help Center
                      </TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent
                      side="right"
                      align="end"
                      sideOffset={railMenuOffset(40)}
                      onCloseAutoFocus={(e) => {
                        e.preventDefault();
                      }}
                      className="w-64 max-w-[calc(100vw-24px)] rounded-[25px] sm:rounded-3xl p-1.5 bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 select-none outline-none focus:outline-none ring-0 space-y-0.5"
                    >
                      {renderHelpMenuItems()}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Rail Settings */}
                  <Tooltip open={isOpen || isAnyModalOpen ? false : undefined}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        tabIndex={isOpen ? -1 : 0}
                        onClick={() =>
                          handleOpenSettings(
                            isMobileScreen ? undefined : "general"
                          )
                        }
                        className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                        aria-label="Settings"
                      >
                        <Settings className="w-5 h-5 shrink-0" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={10}
                      className="text-base"
                    >
                      Settings
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>
          </div>

          {/* Expanded Sidebar View (250px) */}
          <div
            data-sidebar-expanded
            suppressHydrationWarning
            className={cn(
              "w-full xl:w-[250px] xl:min-w-[250px] h-full flex flex-col shrink-0 absolute top-0 left-0 z-10",
              isOpen
                ? "pointer-events-auto visible"
                : "pointer-events-none xl:invisible"
            )}
            aria-hidden={!isOpen}
          >
            <div className="h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] px-2 flex items-center justify-between relative z-20 shrink-0 max-xl:border-b max-xl:border-transparent">
              {!isAuthenticated ? (
                <Popover
                  open={guestPopoverOpen}
                  onOpenChange={(open) => {
                    setGuestPopoverOpen(open);
                    if (open) {
                      setWebSearchHoverOpen(false);
                    }
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      className="group flex h-10 items-center gap-1 rounded-full px-4 text-xl font-medium tracking-tight text-foreground hover:bg-secondary max-xl:dark:hover:bg-[#404040] data-[state=open]:bg-secondary data-[state=open]:max-xl:dark:bg-[#404040] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                    >
                      <span className="max-xl:leading-none max-xl:-translate-y-px">CloseAI</span>
                      <ChevronDown className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    sideOffset={10}
                    collisionPadding={9}
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    className="w-[350px] max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)] p-0 rounded-[25px] sm:rounded-3xl bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 overflow-x-hidden overflow-y-auto text-left z-[9999] transition-none animate-none duration-0 !transition-none !animate-none outline-none focus:outline-none focus:ring-0"
                  >
                    <div className="h-32 w-full relative overflow-hidden bg-gradient-to-br from-[#9eb1ff] via-[#b6c7ff] to-[#cfe2fe]" />
                    <div className="p-4">
                      <h4 className="text-[15.5px] font-semibold text-foreground dark:text-white tracking-tight leading-snug">
                        Try advanced features for free
                      </h4>
                      <p className="text-base text-muted-foreground mt-1.5 leading-relaxed">
                        Log in to get efficient responses, use advanced thinking capabilities, upload files, and more.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setGuestPopoverOpen(false);
                            handleOpenLoginModal();
                          }}
                          className="h-10 px-4 rounded-full bg-card hover:bg-secondary text-card-foreground border border-border/80 dark:border-white/10 dark:bg-[#303030] dark:hover:bg-[#404040] text-base font-normal transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background select-none"
                        >
                          Log in
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setGuestPopoverOpen(false);
                            handleOpenLoginModal();
                          }}
                          className="h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background select-none"
                        >
                          Sign up for free
                        </button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              ) : (
                <DropdownMenu
                  modal={false}
                  open={productMenuOpen}
                  onOpenChange={setProductMenuOpen}
                >
                  <DropdownMenuTrigger asChild>
                    <button
                      tabIndex={isOpen ? 0 : -1}
                      className="group flex h-10 items-center gap-1 rounded-full px-4 text-xl font-medium tracking-tight text-foreground hover:bg-secondary data-[state=open]:bg-secondary transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                    >
                      <span className="max-xl:leading-none max-xl:-translate-y-px">CloseAI</span>
                      <ChevronDown className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    sideOffset={10}
                    collisionPadding={8}
                    style={{ width: dockWidth || undefined }}
                    className="max-w-[var(--radix-dropdown-menu-content-available-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 select-none transition-none animate-none"
                  >
                    <DropdownMenuItem aria-current="true" className="group justify-between gap-3 p-2.5">
                      <div className="flex flex-col">
                        <span className="text-xl font-semibold">CloseAI</span>
                        <span className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          Create, learn, and explore
                        </span>
                      </div>
                      <Check className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      aria-disabled="true"
                      aria-label="Codex, coming soon"
                      onSelect={(event) => event.preventDefault()}
                      className="flex-col items-start p-2.5 cursor-not-allowed opacity-60"
                    >
                      <AnimatedComingSoonText
                        label="Codex"
                        comingSoonText="Coming soon"
                        className="text-xl font-semibold py-0"
                      />
                      <span className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        Build, debug, and ship
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <div
                className={cn(
                  "flex items-center",
                  "gap-1 xl:gap-0.5"
                )}
              >
                {/* Desktop Search Button (mobile search lives next to Settings in the bottom dock) */}
                <Tooltip open={isOpen && !isAnyModalOpen ? undefined : false}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Search anything"
                      className="hidden xl:inline-flex w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/80 dark:border-none cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                      onClick={handleOpenSearchModal}
                    >
                      <Search className="w-5 h-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    sideOffset={10}
                    className="text-base"
                  >
                    Search anything
                  </TooltipContent>
                </Tooltip>

                {isGuestMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement)?.blur();
                      setIsCloseBtnHovered(false);
                      setIsLogoHovered(false);
                      setIsBorderHovered(false);
                      setIsEmptySpaceHovered(false);
                      onToggle();
                    }}
                    className="xl:hidden w-10 h-10 rounded-full bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] text-muted-foreground hover:text-foreground border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none shrink-0"
                    aria-label="Close sidebar"
                  >
                    <X className="w-5 h-5 shrink-0" />
                  </button>
                )}

                <Tooltip open={isOpen && !isAnyModalOpen ? undefined : false}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Close sidebar"
                      className={cn(
                        "w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/80 dark:border-none cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background",
                        isGuestMode && "hidden xl:inline-flex"
                      )}
                      onClick={(e) => {
                        (e.currentTarget as HTMLElement)?.blur();
                        setIsCloseBtnHovered(false);
                        setIsLogoHovered(false);
                        setIsBorderHovered(false);
                        setIsEmptySpaceHovered(false);
                        onToggle();
                      }}
                      onMouseEnter={() => setIsCloseBtnHovered(true)}
                      onMouseLeave={() => setIsCloseBtnHovered(false)}
                    >
                      <PanelLeft className="w-5 h-5 pointer-events-none" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    sideOffset={10}
                    className="text-base"
                  >
                    Close sidebar
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* New chat & Guest Items
                Icon rows use pl-3 (12px): 8px container padding + 12px = icon at x 20 (center x 30),
                the exact same x as the 60px collapsed rail icons. */}
            <div className="px-2 pt-1 pb-2 space-y-1.5 relative z-20">
              {false && (
                <div className="relative group mb-1">
                  <input
                    type="text"
                    placeholder="Search anything"
                    value={searchQuery}
                  />
                </div>
              )}

              <button
                onClick={() => {
                  handleNewChatAction();
                }}
                className={cn(
                  "ml-0.5 w-[calc(100%-0.125rem)] flex items-center justify-between h-10 px-2.5 rounded-full hover:bg-secondary text-foreground text-base group cursor-pointer outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background",
                  isNewChat && "bg-secondary",
                  "max-xl:hidden"
                )}
                aria-current={isNewChat ? "page" : undefined}
              >
                <div className="flex items-center gap-2">
                  <SquarePen className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                  <span className="whitespace-nowrap">New chat</span>
                </div>
              </button>

              {user && (
                <>
                  {/* Create images / Images */}
                  <button
                    type="button"
                    tabIndex={!isOpen ? -1 : 0}
                    className="w-full flex items-center justify-between h-10 pl-3 pr-2.5 rounded-full hover:bg-secondary text-foreground text-base group cursor-pointer transition-colors duration-150 text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
                  >
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 !cursor-not-allowed" />
                      <ResponsiveSidebarLabel
                        desktop="Create images"
                        mobile="Images"
                        comingSoon
                      />
                    </div>
                  </button>

                  {/* Web search / Search */}
                  <button
                    type="button"
                    tabIndex={!isOpen ? -1 : 0}
                    className="w-full flex items-center justify-between h-10 pl-3 pr-2.5 rounded-full hover:bg-secondary text-foreground text-base group cursor-pointer transition-colors duration-150 text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60"
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 !cursor-not-allowed" />
                      <ResponsiveSidebarLabel
                        desktop="Web search"
                        mobile="Search"
                        comingSoon
                      />
                    </div>
                  </button>
                </>
              )}

              {!user && (
                <>
                  {/* Create images / Images */}
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenLoginModal({
                        description: isMobileScreen
                          ? "To continue with Images"
                          : "To continue with Create images",
                      });
                    }}
                    className="w-full flex items-center justify-between h-10 pl-3 pr-2.5 rounded-full hover:bg-secondary dark:max-xl:hover:bg-[#404040] text-foreground text-base group cursor-pointer transition-colors duration-150 text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                  >
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      <ResponsiveSidebarLabel
                        desktop="Create images"
                        mobile="Images"
                      />
                    </div>
                  </button>

                  {/* Web search / Search */}
                  <HoverCard
                    open={webSearchHoverOpen}
                    onOpenChange={handleWebSearchHover}
                    openDelay={isMobileScreen ? 0 : 100}
                    closeDelay={200}
                  >
                    <HoverCardTrigger
                      asChild
                      onPointerDown={(event) => {
                        if (isMobileScreen && event.pointerType === "touch" && event.isPrimary) {
                          handleWebSearchHover(true);
                        }
                      }}
                      onPointerCancel={() => setWebSearchHoverOpen(false)}
                      onClick={() =>
                        handleOpenLoginModal({
                          description: isMobileScreen
                            ? "To continue with Search"
                            : "To continue with Web search",
                        })
                      }
                    >
                      <button
                        type="button"
                        className="w-full flex items-center justify-between h-10 pl-3 pr-2.5 rounded-full hover:bg-secondary dark:max-xl:hover:bg-[#404040] text-foreground text-base group cursor-pointer transition-colors duration-150 data-[state=open]:bg-secondary dark:max-xl:data-[state=open]:bg-[#404040] outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                      >
                        <div className="flex items-center gap-2">
                          <Globe
                            className=
                              "w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors"
                          />
                          <ResponsiveSidebarLabel
                            desktop="Web search"
                            mobile="Search"
                          />
                        </div>
                      </button>
                    </HoverCardTrigger>
                    {renderWebSearchHoverCardContent(
                      () => setWebSearchHoverOpen(false),
                      "bottom"
                    )}
                  </HoverCard>

                  {/* Small Screen Devices: Guest Callout Card moved under Search */}
                  <div className="xl:hidden w-full flex flex-col space-y-1 select-none pt-0.5">
                    {/* Divider above 'Get efficient responses to you' */}
                    <div className="w-full border-t border-border/80 dark:border-white/10 my-1" />

                    {/* Guest Callout Card */}
                    <div className="w-full pt-1 pb-1 px-3 space-y-1.5 select-text text-left">
                      <div className="text-[15.5px] font-semibold text-foreground text-left leading-snug">
                        Get efficient responses to you
                      </div>
                      <div className="text-base text-muted-foreground leading-snug text-left">
                        Log in to get efficient responses, plus thinking
                        capabilities, upload files and more.
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenLoginModal()}
                        className="w-full mt-3 h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none"
                      >
                        Log in
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Chat History Stream (Only for authenticated users) */}
            {user ? (
              <div
                ref={chatListRef}
                onScroll={(e) => {
                  updateChatListScrollBorders(e.currentTarget);
                }}
                className={cn(
                  "flex-1 px-2 overflow-y-auto border-t transition-colors duration-200 sidebar-scroll min-h-0 max-xl:[touch-action:pan-y_pinch-zoom]",
                  chatStreamScrolled
                    ? "border-border/80 dark:border-white/10"
                    : "border-transparent"
                )}
              >
                {isLoading ? (
                  <div className="space-y-5 py-3 select-none">
                    {/* PINNED Skeleton Group */}
                    <div className="space-y-2">
                      <div className="h-3 w-20 bg-muted-foreground/20 rounded animate-pulse ml-3" />
                      <div className="space-y-1.5">
                        <div className="h-8 w-full bg-secondary dark:bg-neutral-800/60 rounded-xl animate-pulse" />
                      </div>
                    </div>

                    {/* ARCHIVED Skeleton Group */}
                    <div className="space-y-2 pt-1">
                      <div className="h-3 w-24 bg-muted-foreground/20 rounded animate-pulse ml-3" />
                      <div className="space-y-1.5">
                        <div className="h-8 w-full bg-secondary dark:bg-neutral-800/50 rounded-xl animate-pulse" />
                      </div>
                    </div>

                    {/* CHATS Skeleton Group */}
                    <div className="space-y-2 pt-1">
                      <div className="h-3 w-16 bg-muted-foreground/20 rounded animate-pulse ml-3" />
                      <div className="space-y-1.5">
                        <div className="h-8 w-full bg-secondary dark:bg-neutral-800/50 rounded-xl animate-pulse" />
                        <div className="h-8 w-full bg-secondary dark:bg-neutral-800/50 rounded-xl animate-pulse" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    {/* Pin chats Section */}
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleSection("Pinned")}
                        className="w-full flex items-center justify-between pl-3 pr-2 py-1 rounded-xl text-base font-semibold tracking-wider text-foreground select-none cursor-pointer transition-colors group/section text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                      >
                        <span>Pin chats</span>
                        <AnimatedChevron
                          open={!collapsedSections["Pinned"]}
                          disableHover
                          orientation="right-down"
                          size={20}
                          className="text-muted-foreground group-hover/section:text-foreground shrink-0 xl:opacity-0 xl:group-hover/section:opacity-100 transition-all duration-150"
                        />
                      </button>
                      {!collapsedSections["Pinned"] && (
                        <>
                          {(groupedChats["Pinned"] || []).length === 0 ? (
                            <div className="pl-3 pr-2 py-1 text-[13.5px] text-muted-foreground/60 select-none font-normal">
                              No pin chats found
                            </div>
                          ) : (
                            groupedChats["Pinned"].map((chat) =>
                              renderChatItem(chat)
                            )
                          )}
                        </>
                      )}
                    </div>

                    {/* Archive chats Section */}
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleSection("Archived")}
                        className="w-full flex items-center justify-between pl-3 pr-2 py-1 rounded-xl text-base font-semibold tracking-wider text-foreground select-none cursor-pointer transition-colors group/section text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                      >
                        <span>Archive chats</span>
                        <AnimatedChevron
                          open={!collapsedSections["Archived"]}
                          disableHover
                          orientation="right-down"
                          size={20}
                          className="text-muted-foreground group-hover/section:text-foreground shrink-0 xl:opacity-0 xl:group-hover/section:opacity-100 transition-all duration-150"
                        />
                      </button>
                      {!collapsedSections["Archived"] && (
                        <>
                          {(groupedChats["Archived"] || []).length === 0 ? (
                            <div className="pl-3 pr-2 py-1 text-[13.5px] text-muted-foreground/60 select-none font-normal">
                              No archive chats found
                            </div>
                          ) : (
                            groupedChats["Archived"].map((chat) =>
                              renderChatItem(chat)
                            )
                          )}
                        </>
                      )}
                    </div>

                    {/* Recent chats Section */}
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleSection("Recents")}
                        className="w-full flex items-center justify-between pl-3 pr-2 py-1 rounded-xl text-base font-semibold tracking-wider text-foreground select-none cursor-pointer transition-colors group/section text-left outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background"
                      >
                        <span>Recent chats</span>
                        <AnimatedChevron
                          open={!collapsedSections["Recents"]}
                          disableHover
                          orientation="right-down"
                          size={20}
                          className="text-muted-foreground group-hover/section:text-foreground shrink-0 xl:opacity-0 xl:group-hover/section:opacity-100 transition-all duration-150"
                        />
                      </button>

                      {!collapsedSections["Recents"] && (
                        <>
                          {groupedChats["Recents"].length === 0 ? (
                            <div className="pl-3 pr-2 py-1 text-[13.5px] text-muted-foreground/60 select-none font-normal">
                              No recent chats found
                            </div>
                          ) : (
                            groupedChats["Recents"].map((chat) =>
                              renderChatItem(chat)
                            )
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 min-h-0" />
            )}

            {/* Expanded Bottom Dock (mt-auto)
                Unified px-2 across screens provides consistent 8px margins for Chat on the left and Settings / Profile on the right. */}
            <div
              ref={dockRef}
              className={cn(
                "mt-auto w-full relative z-20 select-none px-2",
                user || isAuthLoading
                  ? cn(
                      "pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] border-t transition-colors duration-200",
                      chatStreamCanScrollDown
                        ? "border-border/80 dark:border-white/10"
                        : "border-transparent"
                    )
                  : "pt-2 max-xl:pt-0 max-xl:pb-0 pb-[max(env(safe-area-inset-bottom),0.5rem)]"
              )}
            >
              {isAuthLoading ? (
                /* Profile skeleton while the session loads */
                <>
                  <div className="hidden xl:flex w-full h-12 items-center gap-2.5 pl-[6px] pr-2 animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-secondary dark:bg-neutral-800/80 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-24 rounded bg-secondary dark:bg-neutral-800/80" />
                      <div className="h-2.5 w-10 rounded bg-secondary dark:bg-neutral-800/60" />
                    </div>
                  </div>
                  <div className="xl:hidden w-full h-10 flex items-center justify-between gap-3 animate-pulse">
                    <div className="h-10 w-32 rounded-full bg-secondary dark:bg-neutral-800/80" />
                    <div className="w-10 h-10 rounded-full bg-secondary dark:bg-neutral-800/80 shrink-0" />
                  </div>
                </>
              ) : user ? (
                <>
                  {/* Desktop Only: Authenticated User Profile Row */}
                  <div className="hidden xl:flex w-full h-12 items-center justify-between relative">
                    <DropdownMenu
                      modal={false}
                      open={accountMenuOpen && !isMobileScreen}
                      onOpenChange={(open) => {
                        setAccountMenuOpen(open);
                        if (!open) setAccountSubView("main");
                      }}
                    >
                      <Tooltip open={accountMenuOpen ? false : undefined}>
                        <TooltipTrigger asChild>
                          <DropdownMenuTrigger asChild>
                            <div
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setAccountMenuOpen((prev) => !prev);
                                }
                              }}
                              onMouseLeave={() => setIsDownloadHovered(false)}
                              className={cn(
                                "w-full h-full flex items-center justify-between rounded-xl transition-colors duration-200 cursor-pointer select-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background pl-[6px] pr-1.5 min-w-0",
                                !isDownloadHovered && "profile-hover-bg",
                                accountMenuOpen && "profile-hover-bg-active"
                              )}
                            >
                              {/* Profile Section */}
                              <div className="h-full flex items-center justify-start min-w-0 flex-1 gap-2.5 text-left">
                                {showProfileSkeleton ? (
                                  <>
                                    {/* Skeleton: avatar + name + plan */}
                                    <div className="w-8 h-8 rounded-full shrink-0 bg-secondary dark:bg-neutral-800/80 animate-pulse" />
                                    <div className="flex-1 min-w-0 space-y-1.5 animate-pulse">
                                      <div className="h-3 w-24 rounded bg-secondary dark:bg-neutral-800/80" />
                                      <div className="h-2.5 w-10 rounded bg-secondary dark:bg-neutral-800/60" />
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    {/* Non-blinking avatar placeholder */}
                                    <div className="relative z-50 shrink-0 opacity-0">
                                      {renderAvatarContent()}
                                    </div>

                                    {/* Expanded User Details */}
                                    <div className="flex-1 min-w-0 transition-all duration-200 flex flex-col justify-center py-0.5">
                                      <p className="text-base font-medium profile-name-accent truncate leading-tight pt-0.5">
                                        {displayName}
                                      </p>
                                      <p
                                        className="text-sm text-muted-foreground leading-tight truncate pb-0.5"
                                        suppressHydrationWarning
                                      >
                                        @{username}
                                      </p>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </DropdownMenuTrigger>
                        </TooltipTrigger>
                      </Tooltip>

                      {/* Account Dropdown */}
                      <DropdownMenuContent
                        side="top"
                        align="start"
                        sideOffset={10}
                        className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)] max-w-[var(--radix-dropdown-menu-trigger-width)] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#101010] border border-border/80 outline-none focus:outline-none ring-0"
                      >
                        {renderAccountMenuItems()}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Small Screen Devices: Authenticated Bottom Action Dock (Chat + Profile Image Button on left + Settings Button on right) */}
                  <DropdownMenu
                    modal={false}
                    open={mobileAccountMenuOpen && isMobileScreen}
                    onOpenChange={(open) => {
                      setMobileAccountMenuOpen(open);
                      if (!open) setAccountSubView("main");
                    }}
                  >
                    <div
                      className="xl:hidden w-full h-10 flex items-center justify-between gap-3"
                    >
                      {/* New button */}
                      <button
                        type="button"
                        onClick={() => {
                          handleNewChatAction();
                        }}
                        className="h-10 px-4 rounded-full bg-send-btn text-send-btn-foreground font-medium text-base flex items-center gap-2 hover:opacity-90 active:opacity-60 transition-all cursor-pointer outline-none focus:outline-none select-none"
                      >
                        <SquarePen className="w-5 h-5 shrink-0" />
                        <span>New</span>
                      </button>

                      {/* Search Button */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleOpenSearchModal}
                          className="w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none shrink-0"
                          aria-label="Search anything"
                        >
                          <Search className="w-5 h-5 shrink-0" />
                        </button>

                        {/* Settings Button */}
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none shrink-0",
                              mobileAccountMenuOpen && "bg-secondary text-foreground"
                            )}
                            aria-label="Account menu"
                          >
                            <Settings className="w-5 h-5 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                      </div>
                    </div>

                    <DropdownMenuContent
                      side="top"
                      align="end"
                      sideOffset={10}
                      style={{ width: dockWidth ? `${dockWidth}px` : "auto" }}
                      className="max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#101010] border border-border/80 outline-none focus:outline-none ring-0"
                    >
                      {renderAccountMenuItems()}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                /* Guest Bottom Dock */
                <div className="w-full space-y-1.5 select-none">
                  {/* Desktop Only: Expanded Help, Plans, Settings, and Callout Card */}
                  <div className="hidden xl:block space-y-1.5">
                    {/* Plans */}
                    <Link
                      id="guest-sidebar-pricing-plans"
                      href="/product/plans"
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={!isOpen ? -1 : 0}
                      className="w-full h-10 pl-3 pr-2.5 flex items-center justify-between rounded-full hover:bg-secondary text-foreground group cursor-pointer transition-colors duration-150 select-none overflow-hidden outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      aria-label="Plans"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CreditCard className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
                        <span className="text-base font-normal leading-normal whitespace-nowrap">
                          Plans
                        </span>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-all duration-150" />
                    </Link>

                    {/* Expanded Help */}
                    <DropdownMenu
                      modal={false}
                      open={guestHelpMenuOpen && !isMobileScreen}
                      onOpenChange={(open) => {
                        setGuestHelpMenuOpen(open);
                        if (open) setMobileHelpMenuOpen(false);
                      }}
                    >
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          tabIndex={!isOpen ? -1 : 0}
                          className={cn(
                            "w-full h-10 pl-3 pr-2.5 flex items-center justify-between rounded-full hover:bg-secondary text-foreground group cursor-pointer transition-colors duration-150 select-none overflow-hidden outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                            guestHelpMenuOpen && !isMobileScreen && "bg-secondary"
                          )}
                          aria-label="Help Center"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <LifeBuoy className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
                            <span className="text-base font-normal leading-normal whitespace-nowrap">
                              Help Center
                            </span>
                          </div>
                          <ChevronsUpDown className={cn(
                            "w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-all duration-150",
                            guestHelpMenuOpen && !isMobileScreen ? "opacity-100" : "opacity-100 xl:opacity-0 xl:group-hover:opacity-100"
                          )} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        side="top"
                        align="start"
                        sideOffset={10}
                        className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)] max-w-[var(--radix-dropdown-menu-trigger-width)] rounded-[25px] sm:rounded-3xl p-1.5 bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 select-none outline-none focus:outline-none ring-0 space-y-0.5"
                      >
                        {renderHelpMenuItems()}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Settings */}
                    <button
                      type="button"
                      tabIndex={!isOpen ? -1 : 0}
                      onClick={() =>
                        handleOpenSettings(
                          isMobileScreen ? undefined : "general"
                        )
                      }
                      className="w-full h-10 pl-3 pr-2.5 flex items-center justify-between rounded-full hover:bg-secondary text-foreground group cursor-pointer transition-colors duration-150 select-none overflow-hidden outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      aria-label="Settings"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Settings className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors" />
                        <span className="text-base font-normal leading-normal whitespace-nowrap">
                          Settings
                        </span>
                      </div>
                    </button>

                    {/* Divider above 'Get efficient responses to you' */}
                    <div className="w-full border-t border-border/80 dark:border-white/10 my-2" />

                    {/* Desktop Guest Callout Card */}
                    <div className="w-full pt-1 pb-1 px-3 space-y-1.5 select-text text-left">
                      <div className="text-[15.5px] font-semibold text-foreground text-left leading-snug">
                        Get efficient responses to you
                      </div>
                      <div className="text-base text-muted-foreground leading-snug text-left">
                        Log in to get efficient responses, plus thinking
                        capabilities, upload files and more.
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenLoginModal()}
                        className="w-full mt-3 h-10 px-4 rounded-full bg-black hover:bg-neutral-800 text-white border border-transparent dark:bg-white dark:text-black dark:border-none hover:opacity-90 active:opacity-60 text-base font-medium transition-colors cursor-pointer flex items-center justify-center text-center leading-none outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background"
                      >
                        Log in
                      </button>
                    </div>
                  </div>

                  {/* Small Screen Devices: Guest Bottom Action Dock (Chat + Settings Dropdown Button) */}
                  <DropdownMenu
                    modal={false}
                    open={mobileGuestSettingsMenuOpen && isMobileScreen}
                    onOpenChange={(open) => {
                      setMobileGuestSettingsMenuOpen(open);
                      if (!open) setMobileGuestSubView("main");
                    }}
                  >
                    <div
                      className="xl:hidden w-full h-12 sm:h-16 pb-[env(safe-area-inset-bottom,0px)] flex items-center justify-between gap-3"
                    >
                      {/* New button */}
                      <button
                        type="button"
                        onClick={() => {
                          handleNewChatAction();
                        }}
                        className="h-10 px-4 rounded-full bg-send-btn text-send-btn-foreground font-medium text-base flex items-center gap-2 hover:opacity-90 active:opacity-60 transition-all cursor-pointer outline-none focus:outline-none select-none"
                      >
                        <SquarePen className="w-5 h-5 shrink-0" />
                        <span>New</span>
                      </button>

                      {/* Search Button */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleOpenSearchModal}
                          className="w-10 h-10 rounded-full bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] text-muted-foreground hover:text-foreground border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none shrink-0"
                          aria-label="Search anything"
                        >
                          <Search className="w-5 h-5 shrink-0" />
                        </button>

                        {/* Settings Button */}
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "w-10 h-10 rounded-full bg-white dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040] text-muted-foreground hover:text-foreground border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none shrink-0",
                              mobileGuestSettingsMenuOpen && "bg-secondary dark:bg-[#404040] text-foreground"
                            )}
                            aria-label="Settings"
                          >
                            <Settings className="w-5 h-5 shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                      </div>
                    </div>

                    <DropdownMenuContent
                      side="top"
                      align="end"
                      sideOffset={10}
                      style={{ width: dockWidth ? `${dockWidth}px` : "auto" }}
                      className="w-64 max-w-[calc(100vw-24px)] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10 outline-none focus:outline-none ring-0"
                    >
                      {renderGuestSettingsMenuItems()}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Logout Confirmation Modal — mounted here, outside the isOpen branch,
          so it renders whether the sidebar is expanded or collapsed to the rail. */}
      <LogoutModal
        open={showLogoutModal}
        onOpenChange={(open) => {
          if (!open) {
            closeModalWithSidebarRestore(() => setShowLogoutModal(false));
          } else {
            setShowLogoutModal(true);
          }
        }}
        onConfirm={handleLogoutConfirm}
        userName={user ? displayName : undefined}
        userEmail={user?.email || undefined}
        userAvatar={user ? avatarUrl : undefined}
      />

      <ShareChatModal
        chat={chatToShare}
        onOpenChange={(open) => {
          if (!open) closeModalWithSidebarRestore(() => setChatToShare(null));
        }}
      />

      {/* Delete Confirmation Modal — same reasoning as above. */}
      <DeleteModal
        open={!!chatToDelete}
        onOpenChange={(open) => {
          if (!open) {
            closeModalWithSidebarRestore(() => setChatToDelete(null));
          }
        }}
        itemTitle={chatToDelete?.title || "Chat"}
        isActive={chatToDelete?.id === currentChatId}
        starred={chatToDelete?.starred}
        archived={chatToDelete?.archived}
        onConfirm={() => {
          if (chatToDelete) {
            onDeleteChat(chatToDelete.id);
            closeModalWithSidebarRestore(() => setChatToDelete(null));
          }
        }}
      />

      {/* Search anything Modal */}
      <SearchModal
        open={showSearchModal}
        onOpenChange={(open) => {
          if (!open) {
            closeModalWithSidebarRestore(() => setShowSearchModal(false));
          } else {
            handleOpenSearchModal();
          }
        }}
        chats={chats}
        currentChatId={currentChatId}
        onChatSelect={handleSearchChatSelect}
        isGuest={!user}
        onOpenLoginModal={() =>
          handleOpenLoginModal({
            description: "To continue with Search anything",
          })
        }
      />

      {/* Report Bug / Feedback Modal */}
      <ReportBugModal
        open={showReportBugModal}
        onOpenChange={(open) => {
          if (!open) {
            closeModalWithSidebarRestore(() => setShowReportBugModal(false));
          } else {
            setShowReportBugModal(true);
          }
        }}
      />
    </>
  );
}

export default Sidebar;
