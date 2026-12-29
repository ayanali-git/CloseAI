"use client";

import { useEffect, useState } from "react";
import {
  CheckIcon,
  DotsThreeIcon,
  LinkedinLogoIcon,
  LinkIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { Globe, X } from "lucide-react";
import { ChatPreview } from "@/components/modals/delete-chat-modal";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useModalTheme } from "@/hooks/use-modal-theme";
import type { Chat } from "@/lib/chat-service";
import toast from "@/lib/toast";
import { cn } from "@/lib/utils";

function chatUrl(chatId: string) {
  return `${window.location.origin}/sc/${chatId}`;
}

export async function copyChatLink(chatId: string, successMessage = "Public link copied!") {
  try {
    await navigator.clipboard.writeText(chatUrl(chatId));
    toast.success(successMessage);
    return true;
  } catch {
    toast.error("Failed to copy public link");
    return false;
  }
}

interface ShareChatModalProps {
  chat: Chat | null;
  onOpenChange: (open: boolean) => void;
}

export function ShareChatModal({ chat, onOpenChange }: ShareChatModalProps) {
  const { isGuest } = useModalTheme(false, !!chat);

  return (
    <BottomSheet
      open={!!chat}
      onOpenChange={onOpenChange}
      snapPoints={["auto"]}
      maxSnap={0.96}
      contentClassName="flex flex-col"
      className={cn(
        "max-w-[440px] bg-white border border-border/80 dark:border-none",
        isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
      )}
    >
      <div className="flex min-h-0 flex-col space-y-4 pt-1 pb-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Share chat
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="hidden xl:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {chat && <ShareChatContent key={chat.id} chat={chat} isGuest={isGuest} />}
      </div>
    </BottomSheet>
  );
}

function ShareChatContent({ chat, isGuest }: { chat: Chat; isGuest: boolean }) {
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (copying || copied) return;
    setCopying(true);
    setCopied(await copyChatLink(chat.id, "Link copied!"));
    setCopying(false);
  };

  const url = chatUrl(chat.id);
  const title = chat.title || "Chat";
  const actions = [
    {
      label: copied ? "Copied" : "Copy",
      ariaLabel: copied ? "Link copied" : "Copy link",
      icon: copied ? CheckIcon : LinkIcon,
      onClick: handleCopy,
      disabled: copied || copying,
    },
    {
      label: "X",
      ariaLabel: "Share on X",
      icon: XLogoIcon,
      onClick: () => window.open(
        `https://x.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
        "_blank", "noopener,noreferrer"
      ),
    },
    {
      label: "LinkedIn",
      ariaLabel: "Share on LinkedIn",
      icon: LinkedinLogoIcon,
      onClick: () => window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        "_blank", "noopener,noreferrer"
      ),
    },
    {
      label: "More",
      ariaLabel: "Share more",
      icon: DotsThreeIcon,
      onClick: () => {
        if (!navigator.share) return handleCopy();
        navigator.share({ title, url }).catch((error) => {
          if (error.name !== "AbortError") toast.error("Failed to share chat");
        });
      },
    },
  ];

  return (
    <>
      <ChatPreview text={title} />

      <div
        className={cn(
          "w-full flex items-start gap-2.5 p-3 rounded-2xl bg-secondary text-left text-xs text-muted-foreground",
          isGuest ? "dark:bg-[#404040]" : "dark:bg-[#202020]"
        )}
      >
        <Globe className="w-5 h-5 shrink-0" />
        <span className="leading-normal">Anyone with this link can view this chat.</span>
      </div>
      <div className="grid grid-cols-4 gap-2 pt-1">
        {actions.map(({ label, ariaLabel, icon: Icon, onClick, disabled }) => (
          <button
            key={ariaLabel}
            type="button"
            aria-label={ariaLabel}
            disabled={disabled}
            onClick={onClick}
            className="group flex flex-col items-center gap-2 cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed"
          >
            <span
              className={cn(
                "flex items-center justify-center w-16 h-16 rounded-full bg-foreground text-background",
                "group-focus-visible:ring-2 group-focus-visible:ring-foreground group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card",
                disabled ? "opacity-60" : "hover:opacity-90 active:opacity-60"
              )}
            >
              <Icon className="w-6 h-6" />
            </span>
            <span className="text-sm font-normal text-foreground select-none">{label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
