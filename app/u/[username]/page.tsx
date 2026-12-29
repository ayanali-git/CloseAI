"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/chat/sidebar";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { ProfilePanel } from "@/components/modals/settings/profile-panel";
import { chatService } from "@/lib/chat-service";
import { supabase } from "@/lib/supabase";
import toast from "@/lib/toast";
import { cn } from "@/lib/utils";
import { ChevronDown, Copy, Loader, PanelRight, Pencil, Search, Upload } from "lucide-react";
import { EditProfileDrawer } from "@/components/chat/drawer";
import { ShareProfileModal } from "@/components/modals/share-profile-modal";
import { AvatarShapeId } from "@/lib/avatar-shapes";
import { AnimatedComingSoonText, OverflowMarquee } from "@/components/ui/animated";
import { getProductionAppUrl } from "@/lib/url";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams();
  const rawParam = (params?.username as string) || "";
  const cleanUsername = decodeURIComponent(rawParam).replace(/^@/, "").trim();

  const { user, loading, isSigningOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const scrollEl = scrollContainerRef.current;
    const contentEl = scrollContentRef.current;
    if (!scrollEl || !contentEl) return;

    const check = () => {
      const overflow =
        Math.max(contentEl.scrollHeight, scrollEl.scrollHeight) -
        scrollEl.clientHeight;
      setIsOverflowing(overflow > 1);
      setCanScrollUp(overflow > 1 && scrollEl.scrollTop > 1);
      setCanScrollDown(overflow > 1 && overflow - scrollEl.scrollTop > 1);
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
    scrollEl.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      scrollEl.removeEventListener("scroll", check);
    };
  }, []);

  const {
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    chats,
    isChatsLoading,
    loadChats,
    deleteChat,
    dockWidth,
  } = useSidebarContext();

  // Close sidebar on small screens when entering profile page
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  }, [setSidebarOpen]);

  const currentName =
    user?.user_metadata?.name ||
    user?.user_metadata?.full_name ||
    cleanUsername ||
    "User";

  const currentUsername =
    user?.user_metadata?.username ||
    user?.user_metadata?.user_name ||
    user?.email?.split("@")[0] ||
    cleanUsername ||
    "user";

  const currentAvatarUrl =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;

  const currentAvatarShape =
    (user?.user_metadata?.avatar_shape as AvatarShapeId) ||
    ((typeof window !== "undefined" &&
      (localStorage.getItem("closeai_avatar_shape") as AvatarShapeId)) ||
      "circle");


  // Enforce consistent /u/@username URL format if user arrived at /u/username without @
  useEffect(() => {
    if (!rawParam) return;
    const decoded = decodeURIComponent(rawParam);
    if (!decoded.startsWith("@") && cleanUsername) {
      router.replace(`/u/@${encodeURIComponent(cleanUsername)}`);
    }
  }, [rawParam, cleanUsername, router]);

  // Auth protection: redirect guests to /gc
  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (isSigningOut) return;
      router.replace("/gc");
      return;
    }
    loadChats();
  }, [user, loading, isSigningOut, router, loadChats]);

  useEffect(() => {
    if (!cleanUsername && !currentUsername) {
      document.title = "CloseAI";
      return;
    }

    const u = cleanUsername || currentUsername;
    const name = currentName || u;
    document.title = `${name} (@${u}) | CloseAI`;

    // Also fetch the canonical profile from Supabase profiles table to ensure freshest display name
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("name, username")
          .ilike("username", u)
          .maybeSingle();

        if (cancelled || !data) return;
        const resolvedName = data.name || name;
        const resolvedUsername = data.username || u;
        document.title = `${resolvedName} (@${resolvedUsername}) | CloseAI`;
      } catch {
        // keep current title
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cleanUsername, currentUsername, currentName]);

  const handleToggleArchive = async (id: string, archived: boolean) => {
    try {
      if (archived) {
        await chatService.toggleChatStar(supabase, id, false);
      }
      await chatService.toggleChatArchive(supabase, id, archived);
      await loadChats();
      toast.success(archived ? "Chat archived" : "Chat unarchived");
    } catch (e) {
      console.error("Error toggling archive:", e);
      toast.error("Failed to update chat archive status");
    }
  };

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <Sidebar
        user={user}
        chats={chats}
        currentChatId={null}
        onChatSelect={(id) => router.push(`/c/${id}`)}
        onNewChat={() => router.push("/c")}
        onDeleteChat={(id) => {
          deleteChat(id)
            .then(() => toast.success("Chat deleted"))
            .catch(() => toast.error("Failed to delete chat"));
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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        isLoading={isChatsLoading || loading || isSigningOut}
      />

      {/* Main Profile Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden selection:bg-secondary selection:text-foreground">
        <header className="absolute top-0 left-0 right-0 z-30 h-12 sm:h-16 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 flex items-center justify-between gap-2 select-none pointer-events-none">
          {/* Left Header Area: Sidebar toggle on small screens */}
          <div className="xl:hidden flex items-center pointer-events-auto pl-3 sm:pl-0 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => toggleSidebar()}
                  disabled={sidebarOpen}
                  className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                  aria-label="Open sidebar"
                >
                  <PanelRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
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

          {/* Center / Desktop-Left Profile Pill Dropdown (matches /c/[id]) */}
          <div className="flex-1 min-w-0 flex items-center justify-center xl:justify-start pointer-events-none">
            {!editDrawerOpen && (
              <DropdownMenu
                modal={false}
                open={profileMenuOpen}
                onOpenChange={setProfileMenuOpen}
              >
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "group pointer-events-auto h-10 w-fit max-w-[min(100%,320px)] xl:max-w-[min(100%,var(--header-pill-max-w,calc((100%_-_668px)/2)))] min-w-0 shrink rounded-full px-4 bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none data-[state=open]:bg-secondary text-foreground flex items-center gap-1 transition-colors cursor-pointer outline-none focus:outline-none select-none",
                      profileMenuOpen && "bg-secondary text-foreground"
                    )}
                    aria-label={
                      loading && !user
                        ? "Loading profile menu"
                        : `Profile options for ${currentName}`
                    }
                  >
                    {loading && !user ? (
                      <span
                        aria-hidden="true"
                        className="block h-5 w-24 min-w-0 max-w-full shrink animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60"
                      />
                    ) : (
                      <OverflowMarquee
                        text={currentName}
                        className="min-w-0 text-base font-medium"
                      />
                    )}
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-muted-foreground group-hover:text-foreground",
                        profileMenuOpen && "text-foreground"
                      )}
                    />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align={
                    typeof window !== "undefined" && window.innerWidth < 1280
                      ? "center"
                      : "start"
                  }
                  sideOffset={5}
                  style={{ width: dockWidth || 233 }}
                  className="max-w-[var(--radix-dropdown-menu-content-available-width)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-[25px] sm:rounded-3xl p-2 bg-white dark:bg-[#101010] border border-border/80"
                >
                  <DropdownMenuItem
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setEditDrawerOpen(true);
                    }}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                  >
                    <Pencil className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                    <span>Edit profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={async () => {
                      try {
                        const profileUrl = `${getProductionAppUrl()}/u/@${cleanUsername}`;
                        await navigator.clipboard.writeText(profileUrl);
                        toast.success("Profile link copied!");
                      } catch {
                        toast.error("Failed to copy profile link");
                      }
                    }}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal cursor-pointer text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                  >
                    <Copy className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                    <span>Copy profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={(e) => e.preventDefault()}
                    className="group flex items-center gap-2 px-3 py-2 rounded-xl text-base font-normal whitespace-nowrap text-left !cursor-not-allowed [&_*]:!cursor-not-allowed opacity-60 select-none text-foreground hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                  >
                    <Search className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground !cursor-not-allowed" />
                    <AnimatedComingSoonText
                      label="Search profile"
                      comingSoonText="Coming soon"
                      className="!cursor-not-allowed py-0"
                    />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Right Header Area: Share action only (matches /c/[id] and /sc/[id]) */}
          <div className="flex items-center pointer-events-auto pr-3 sm:pr-1 shrink-0">
            {!editDrawerOpen && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={isSharing}
                    onClick={() => {
                      setIsSharing(true);
                      setTimeout(() => {
                        setIsSharing(false);
                        setShareModalOpen(true);
                      }, 300);
                    }}
                    className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center text-sm sm:text-base font-medium transition-colors cursor-pointer outline-none focus:outline-none xl:disabled:opacity-60 disabled:pointer-events-auto disabled:cursor-not-allowed select-none shrink-0"
                    aria-label="Share your profile"
                  >
                    {isSharing ? (
                      <Loader className="w-5 h-5 shrink-0 animate-spin text-muted-foreground group-hover:text-foreground" />
                    ) : (
                      <Upload className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  sideOffset={5}
                  className="text-base"
                >
                  Share profile
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </header>

        {/* Content Stream */}
        <div
          ref={scrollContainerRef}
          className={cn(
            "flex-1 w-full overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] no-overscroll",
            isOverflowing && "scroll-fade-y",
            canScrollUp && "scroll-fade-top",
            canScrollDown && "scroll-fade-bottom"
          )}
        >
          <div
            ref={scrollContentRef}
            className="w-full max-w-3xl mx-auto px-6 pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] sm:pt-16 pb-[max(env(safe-area-inset-bottom),1.5rem)] sm:pb-12"
          >
            <div className="py-2">
              <ProfilePanel
                isLoading={isChatsLoading || loading || !user}
                onOpenEdit={() => setEditDrawerOpen(true)}
                onUsernameUpdated={(newUsername) => {
                  router.replace(`/u/@${encodeURIComponent(newUsername)}`);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Edit profile Drawer */}
      <EditProfileDrawer
        isOpen={editDrawerOpen}
        onOpenChange={setEditDrawerOpen}
        currentName={currentName}
        currentUsername={currentUsername}
        currentAvatarUrl={currentAvatarUrl}
        currentAvatarShape={currentAvatarShape}
        onProfileUpdated={({ username: newUsername }) => {
          if (newUsername && newUsername !== cleanUsername) {
            router.replace(`/u/@${encodeURIComponent(newUsername)}`);
          }
        }}
      />

      {/* Share your profile Modal */}
      <ShareProfileModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
        username={cleanUsername}
        displayName={currentName}
        avatarUrl={currentAvatarUrl}
        avatarShape={currentAvatarShape}
      />
    </div>
  );
}
