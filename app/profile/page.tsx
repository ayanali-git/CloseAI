"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/chat/sidebar";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { ProfilePanel } from "@/components/modals/settings/profile-panel";
import { ChevronDown, PanelRight, Upload } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { chatService } from "@/lib/chat-service";
import { supabase } from "@/lib/supabase";
import toast from "@/lib/toast";
import { cn } from "@/lib/utils";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { user, loading, isSigningOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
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
  } = useSidebarContext();

  // Ensure sidebar is closed on mobile during profile redirect
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  }, [setSidebarOpen]);

  // Dynamic document title: "Name (@username) | CloseAI"
  useEffect(() => {
    if (!user) {
      document.title = "CloseAI";
      return;
    }
    const name =
      user.user_metadata?.name ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "User";
    const username = (
      user.user_metadata?.username ||
      user.user_metadata?.user_name ||
      user.email?.split("@")[0] ||
      "user"
    ).trim();
    document.title = `${name} (@${username}) | CloseAI`;
  }, [user]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (isSigningOut) return;
      router.replace("/gc");
      return;
    }

    loadChats();

    const username = (
      user.user_metadata?.username ||
      user.user_metadata?.user_name ||
      user.email?.split("@")[0] ||
      "user"
    ).trim();

    router.replace(`/u/@${encodeURIComponent(username)}`);
  }, [user, loading, isSigningOut, router, loadChats]);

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

          {/* Center / Desktop-Left Profile Pill Placeholder (matches /u/@username & /c/[id]) */}
          <div className="flex-1 min-w-0 flex items-center justify-center xl:justify-start pointer-events-none">
            <div
              aria-hidden="true"
              className="h-10 w-fit max-w-[min(100%,320px)] xl:max-w-[min(100%,var(--header-pill-max-w,calc((100%_-_668px)/2)))] min-w-0 shrink rounded-full px-4 bg-background border border-border/80 dark:border-none flex items-center gap-1"
            >
              <span className="block h-5 w-24 min-w-0 max-w-full shrink animate-pulse rounded-xl bg-secondary dark:bg-neutral-800/60" />
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
            </div>
          </div>

          {/* Right Header Area: Share action only (matches /u/@username & /c/[id]) */}
          <div className="flex items-center pointer-events-auto pr-3 sm:pr-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled
                  className="group h-10 w-10 rounded-full bg-background border border-border/80 dark:border-none hover:bg-secondary active:bg-secondary text-foreground flex items-center justify-center text-sm sm:text-base font-medium transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                  aria-label="Share your profile"
                >
                  <Upload className="w-5 h-5 shrink-0 text-muted-foreground" />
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
              <ProfilePanel isLoading={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
