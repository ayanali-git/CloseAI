"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { chatService } from "@/lib/chat-service";
import { Sidebar } from "@/components/chat/sidebar";
import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { ChatInput } from "@/components/chat/chat-input";
import { Loader, PanelRight, ChevronDown, Check } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AnimatedArrowUpRight,
  AnimatedComingSoonText,
  AnimatedTempChat,
} from "@/components/ui/animated";
import { useSidebarContext } from "@/components/chat/sidebar-context";
import { isTemporaryChatParam, addTemporaryChat } from "@/lib/temporary-chat";
import { cn } from "@/lib/utils";
import toast from "@/lib/toast";

function ChatWorkPill() {
  const [showComingSoon, setShowComingSoon] = useState(false);

  return (
    <div
      role="group"
      aria-label="Chat and Work"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setShowComingSoon(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setShowComingSoon(false);
      }}
      className="pointer-events-auto mx-1 flex h-10 w-60 min-w-0 items-stretch rounded-full bg-white dark:bg-[#101010] border border-border/80 dark:border-none text-sm font-normal"
    >
      {[
        ["Chat", "Coming", "Ask questions with your files, images, and more"],
        ["Work", "Soon", "Get tasks done with your files, images, and more"],
      ].map(([label, feedback, description]) => (
        <Tooltip key={label} open={showComingSoon ? false : undefined}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={label}
              aria-current={label === "Chat" ? "true" : undefined}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setShowComingSoon(true);
              }}
              className={cn(
                "flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background",
                label === "Chat"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground"
              )}
            >
              <AnimatedComingSoonText
                label={label}
                comingSoonText={feedback}
                isHovered={showComingSoon}
                align="center"
              />
              <span className="hidden motion-reduce:inline">{showComingSoon ? feedback : label}</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={5} className="text-sm">
            {description}
          </TooltipContent>
        </Tooltip>
      ))}
      <span className="sr-only" role="status">{showComingSoon ? "Coming soon" : ""}</span>
    </div>
  );
}

function NewChatContent() {
  const { user, token, loading, isSigningOut } = useAuth();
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
    isChatsLoading,
    loadChats,
    deleteChat,
  } = useSidebarContext();

  const [newChatKey, setNewChatKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isAutoCreating, setIsAutoCreating] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Gemini 3.8 flash");
  const [selectedModelTier, setSelectedModelTier] = useState(4);
  const [thinkMode, setThinkMode] = useState(false);
  const autoCreateTriggeredRef = useRef(false);

  const [isTemporary, setIsTemporary] = useState(() =>
    isTemporaryChatParam(searchParams)
  );
  const isPersonalized = searchParams?.get("personalized") !== "false";
  const [isPersonalizedMenuOpen, setIsPersonalizedMenuOpen] = useState(false);

  const showHeaderButtons = !isSigningOut && !loading && !!user;

  useEffect(() => {
    setIsTemporary(isTemporaryChatParam(searchParams));
  }, [searchParams]);

  const handleSetPersonalized = (val: boolean) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    if (!val) {
      params.set("personalized", "false");
    } else {
      params.delete("personalized");
    }
    const q = params.toString();
    router.replace(`/c${q ? `?${q}` : ""}`, { scroll: false });
  };

  const handleToggleTemporaryChat = () => {
    const next = !isTemporary;
    setIsTemporary(next);
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    if (next) {
      params.set("tc", "true");
    } else {
      params.delete("tc");
      params.delete("personalized");
    }
    const q = params.toString();
    router.replace(`/c${q ? `?${q}` : ""}`, { scroll: false });
  };

  // If unauthorized, redirect to /gc immediately
  useEffect(() => {
    if (loading) return;

    if (!user) {
      if (isSigningOut) return;
      const params = new URLSearchParams(
        typeof window !== "undefined" ? window.location.search : ""
      );
      params.delete("tc");
      params.delete("temporary-chat");
      params.delete("personalized");
      const q = params.toString();
      const search = q ? `?${q}` : "";
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      router.replace(`/gc${search}${hash}`);
      return;
    }

    loadChats();

    const promptToSend =
      queryPrompt ||
      (typeof window !== "undefined"
        ? sessionStorage.getItem("pending_prompt")
        : null);

    if (
      promptToSend &&
      promptToSend.trim() &&
      !autoCreateTriggeredRef.current
    ) {
      autoCreateTriggeredRef.current = true;
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pending_prompt");
      }
      handleAutoCreateAndSend(promptToSend.trim());
    }
  }, [user, loading, isSigningOut, queryPrompt, router]);

  const handleNewChat = () => {
    setMessage("");
    setUploadedFiles([]);
    setNewChatKey((k) => k + 1);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  };

  const handleAutoCreateAndSend = async (promptText: string) => {
    if (!user) return;
    setIsAutoCreating(true);
    try {
      const cleanPrompt = promptText.trim().replace(/\s+/g, " ");
      const { data: newChat, error: chatError } = await supabase
        .from("chats")
        .insert({
          user_id: user.id,
          title: cleanPrompt,
          starred: false,
        })
        .select()
        .single();

      if (chatError || !newChat) {
        throw new Error(chatError?.message || "Failed to create chat");
      }

      if (isTemporary) {
        addTemporaryChat(newChat.id);
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `auto_send_${newChat.id}`,
          JSON.stringify({
            prompt: promptText,
            model: selectedModel,
            think: thinkMode,
            isTemporary,
            isPersonalized,
          })
        );
      }

      const tcQuery = isTemporary
        ? `?tc=true${!isPersonalized ? "&personalized=false" : ""}`
        : "";
      router.replace(`/c/${newChat.id}${tcQuery}`);
    } catch (error: any) {
      console.error("Error auto-starting chat:", error);
      toast.error(error.message || "Failed to start chat");
      setIsAutoCreating(false);
      setMessage(promptText);
    }
  };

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

  const handleSend = async () => {
    if (!message.trim() && uploadedFiles.length === 0) return;
    if (!user) return;

    const messageText = message;
    const filesToSend = [...uploadedFiles];
    setMessage("");
    setUploadedFiles([]);
    setIsTyping(true);

    try {
      let fileData: any[] = [];
      if (filesToSend.length > 0) {
        setIsUploading(true);
        for (const file of filesToSend) {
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
        setIsUploading(false);
      }

      const cleanPrompt = messageText.trim().replace(/\s+/g, " ");
      const { data: newChat, error: chatError } = await supabase
        .from("chats")
        .insert({
          user_id: user.id,
          title: cleanPrompt,
          starred: false,
        })
        .select()
        .single();

      if (chatError || !newChat) {
        throw new Error(chatError?.message || "Failed to create chat");
      }

      if (isTemporary) {
        addTemporaryChat(newChat.id);
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `auto_send_${newChat.id}`,
          JSON.stringify({
            prompt: messageText,
            model: selectedModel,
            think: thinkMode,
            files: fileData,
            isTemporary,
            isPersonalized,
          })
        );
      }

      const tcQuery = isTemporary
        ? `?tc=true${!isPersonalized ? "&personalized=false" : ""}`
        : "";
      router.push(`/c/${newChat.id}${tcQuery}`);
    } catch (error: any) {
      console.error("Error sending message:", error);
      toast.error(error.message || "Failed to send message");
      setMessage(messageText);
      setUploadedFiles(filesToSend);
      setIsTyping(false);
      setIsUploading(false);
    }
  };

  useEffect(() => {
    document.title = "CloseAI";
  }, []);

  return (
    <div className="flex h-full w-full bg-background text-foreground overflow-hidden">
      <title>CloseAI</title>

      {/* Sidebar (Authenticated) */}
      <Sidebar
        user={user}
        chats={chats}
        currentChatId={null}
        onChatSelect={(id) => router.push(`/c/${id}`)}
        onNewChat={handleNewChat}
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
        onToggle={handleToggleSidebar}
        isLoading={isChatsLoading || loading || isSigningOut}
      />

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden selection:bg-secondary selection:text-foreground">
        {/* Transparent Floating Header */}
        <header className="absolute top-0 left-0 right-0 z-30 h-14 pt-[env(safe-area-inset-top,0px)] px-3 sm:px-4 flex items-center justify-between select-none pointer-events-none bg-transparent">
          {/* Left Header Area: Sidebar toggle on small screens */}
          {showHeaderButtons && (
            <div className="flex shrink-0 items-center pl-3 sm:flex-1 sm:pl-0">
              <div className="pointer-events-auto xl:hidden flex items-center">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => handleToggleSidebar()}
                      className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none select-none shrink-0"
                      disabled={sidebarOpen}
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
            </div>
          )}
          {showHeaderButtons && !isTemporary && <ChatWorkPill />}

          {/* Right Header Area: Temporary Chat Controls */}
          {showHeaderButtons && (
            <div className="flex shrink-0 items-center justify-end pr-3 sm:flex-1 sm:pr-1">
              <div className="pointer-events-auto flex items-center gap-2">
                {isTemporary && (
                  <DropdownMenu
                    open={isPersonalizedMenuOpen}
                    onOpenChange={setIsPersonalizedMenuOpen}
                  >
                    <Tooltip open={isPersonalizedMenuOpen ? false : undefined}>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "group h-10 px-2 sm:px-3 rounded-full gap-1 text-foreground flex items-center justify-center text-xs sm:text-[15px] font-medium transition-colors cursor-pointer select-none shrink-0 focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background",
                              isPersonalizedMenuOpen
                                ? "bg-secondary"
                                : "hover:bg-secondary"
                            )}
                            aria-label={isPersonalized ? "Personalized" : "Unpersonalized"}
                          >
                            <span>Personalization</span>
                            <ChevronDown className="w-3.5 h-3.5 stroke-[2] shrink-0 text-muted-foreground group-hover:text-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={5}
                        className="text-base"
                      >
                        {isPersonalized ? "Personalized" : "Unpersonalized"}
                      </TooltipContent>
                    </Tooltip>

                    <DropdownMenuContent
                      align="end"
                      sideOffset={5}
                      className="sm:w-full w-screen rounded-xl p-2 bg-white dark:bg-[#101010] border border-border/80 z-50"
                    >
                      <DropdownMenuItem
                        onClick={() => handleSetPersonalized(true)}
                        className="group flex items-start justify-between gap-3 p-2.5 rounded-xl cursor-pointer hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold text-foreground">
                            Personalized
                          </span>
                          <span className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                            Reference memory, plugins, and custom instructions
                          </span>
                        </div>
                        {isPersonalized && (
                          <Check className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
                        )}
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => handleSetPersonalized(false)}
                        className="group flex items-start justify-between gap-3 p-2.5 rounded-xl cursor-pointer hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary transition-colors"
                      >
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold text-foreground">
                            Unpersonalized
                          </span>
                          <span className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                            Reference memory, plugins, and custom instructions
                          </span>
                        </div>
                        {!isPersonalized && (
                          <Check className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={handleToggleTemporaryChat}
                      className={cn(
                        "group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none flex items-center justify-center transition-colors cursor-pointer select-none shrink-0 focus-visible:outline-none focus-visible:ring-0 xl:focus-visible:ring-2 xl:focus-visible:ring-foreground xl:focus-visible:ring-offset-2 xl:ring-offset-background",
                        isTemporary
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      aria-label="Temporary chat"
                    >
                      <AnimatedTempChat
                        open={isTemporary}
                        size={20}
                        className={cn(
                          "transition-colors",
                          isTemporary
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    align="end"
                    sideOffset={5}
                    className="text-base"
                  >
                    {isTemporary ? "Turn off temporary chat" : "Turn on temporary chat"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          )}
        </header>

        {/* Content Stream */}
        <div className="flex-1 overflow-y-auto no-overscroll">
          <div aria-hidden="true" className="pointer-events-none sticky top-0 z-20 h-0 shrink-0">
            <div className="pt-5 pb-[max(env(safe-area-inset-bottom,0px),0.5rem)] bg-gradient-to-b from-background via-background/80 to-transparent" />
          </div>
          <div className="min-h-full flex flex-col justify-center px-2 sm:px-4 pt-14 pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:pb-8">
            {isAutoCreating ||
            (queryPrompt && !autoCreateTriggeredRef.current) ||
            isSigningOut ||
            (loading && !user) ? (
              <div className="flex-1 w-full h-full flex flex-col items-center justify-center space-y-3 pb-12 text-muted-foreground">
                <Loader className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <WelcomeScreen
                user={user}
                resetKey={newChatKey}
                maxWidthClass="max-w-[820px]"
                onPromptSelect={(prompt) => setMessage(prompt)}
                customTitle={isTemporary ? "Temporary chat" : undefined}
                customSubtitle={
                  isTemporary
                    ? isPersonalized
                      ? "This chat can reference memory, plugins, and custom instructions but it won't appear in your history"
                      : "This chat will ignore memory, plugins, and custom instructions and it won't appear in your history"
                    : undefined
                }
                bottomInputOnMobile={true}
              >
                <ChatInput
                  className="max-w-[820px]"
                  isWelcomeScreen={true}
                  message={message}
                  onMessageChange={setMessage}
                  onSend={handleSend}
                  uploadedFiles={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                  isTyping={isTyping}
                  isUploading={isUploading}
                  selectedModel={selectedModel}
                  onModelChange={setSelectedModel}
                  selectedTier={selectedModelTier}
                  onTierChange={setSelectedModelTier}
                  thinkMode={thinkMode}
                  onThinkModeChange={setThinkMode}
                  centered={false}
                  showDisclaimer={false}
                  isTemporary={isTemporary}
                  isPersonalized={isPersonalized}
                />
              </WelcomeScreen>
            )}
          </div>
        </div>


      </div>
    </div>
  );
}

export default function NewChatPage() {
  return (
    <Suspense fallback={null}>
      <NewChatContent />
    </Suspense>
  );
}
