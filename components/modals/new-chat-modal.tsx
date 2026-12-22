"use client";

import React from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { X } from "lucide-react";
import { useModalTheme } from "@/hooks/use-modal-theme";
import { cn } from "@/lib/utils";

export interface NewChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewChat: () => void;
  onOpenLogin: (options?: { description?: string; title?: string }) => void;
  onOpenSignup?: (options?: { description?: string; title?: string }) => void;
  forceModal?: boolean;
}

export function NewChatModal({
  open,
  onOpenChange,
  onNewChat,
  onOpenLogin,
  onOpenSignup,
  forceModal,
}: NewChatModalProps) {
  const { isGuest } = useModalTheme(undefined, open);
  const handleNewChat = () => {
    onOpenChange(false);
    onNewChat();
  };

  const handleLogin = () => {
    onOpenChange(false);
    onOpenLogin({ description: "To continue with Saved chats" });
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={["auto"]}
      className={cn(
        "max-w-[440px] bg-white border border-border/80 dark:border-none",
        isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
      )}
      forceModal={forceModal}
    >
      <div className="flex flex-col space-y-5 pt-1 pb-2 relative">
        {/* Top-Right Close Button - only on desktop/large screens */}
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="hidden min-[1280px]:flex absolute top-0 right-0 w-10 h-10 rounded-full items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary dark:hover:bg-[#404040] outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-normal tracking-tight text-foreground">
            New Chat
          </h2>
          <p className="text-base text-muted-foreground mt-1.5 leading-relaxed px-2 sm:px-4">
            Start a new chat? your current conversation will be discarded.{" "}
            <button
              type="button"
              onClick={handleLogin}
              className="font-normal text-foreground hover:opacity-90 active:opacity-60 cursor-pointer rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white"
            >
              Log in
            </button>{" "}
            or{" "}
            <button
              type="button"
              onClick={handleLogin}
              className="font-normal text-foreground hover:opacity-90 active:opacity-60 cursor-pointer rounded-full outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white"
            >
              Sign up
            </button>{" "}
            to save your current conversation.
          </p>
        </div>

        {/* Action Buttons styled consistently with LoginModal */}
        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full h-10 rounded-full bg-foreground text-background font-medium text-base hover:opacity-90 active:opacity-60 flex items-center justify-center border border-transparent outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030] transition-colors cursor-pointer select-none"
          >
            New Chat
          </button>

          <button
            type="button"
            onClick={handleLogin}
            className="w-full h-10 rounded-full bg-transparent text-foreground hover:bg-secondary dark:hover:bg-[#404040] font-normal text-base flex items-center justify-center border border-border/80 dark:border-white/10 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030] transition-all cursor-pointer select-none"
          >
            Log in
          </button>         
        </div>
      </div>
    </BottomSheet>
  );
}

export default NewChatModal;
