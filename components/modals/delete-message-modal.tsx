"use client";

import React from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { AlertTriangle, X } from "lucide-react";
import { MessageAttachmentItem } from "@/components/chat/message-attachment";
import { useModalTheme } from "@/hooks/use-modal-theme";
import { cn } from "@/lib/utils";

export interface DeleteMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  promptText: string;
  files?: any[];
  isGuest?: boolean;
}

export function DeleteMessageModal({
  open,
  onOpenChange,
  onConfirm,
  promptText,
  files,
  isGuest: isGuestProp,
}: DeleteMessageModalProps) {
  const { isGuest } = useModalTheme(isGuestProp, open);

  const hasFiles = files && files.length > 0;

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={["auto"]}
      scrollable
      className={cn(
        "max-w-[600px] bg-white border border-border/80 dark:border-none",
        isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
      )}
    >
      <div data-guest={isGuest ? "true" : undefined} className="flex flex-col space-y-5 pt-1 pb-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Delete message?
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className={cn(
              "hidden xl:flex w-10 h-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors cursor-pointer shrink-0",
              isGuest
                ? "hover:bg-[#404040] dark:focus-visible:ring-offset-[#303030] rounded-full"
                : "hover:bg-secondary dark:focus-visible:ring-offset-card rounded-xl"
            )}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Match the Share message preview. */}
        <div className="relative w-full rounded-[25px] sm:rounded-3xl overflow-hidden bg-background border border-border/80 dark:border-none">
          <div className="relative z-0 max-h-[200px] sm:max-h-[400px] min-h-[150px] sm:min-h-[300px] overflow-hidden flex flex-col items-end justify-start px-5 sm:px-6 pt-5 sm:pt-6 pb-16 sm:pb-28 select-text">
            {/* Files Preview — exact same styling & dimensions as message-list */}
            {hasFiles && (
              <div className="flex flex-wrap gap-2.5 mb-2.5 justify-end items-end select-none">
                {files!.map((file: any, i: number) => (
                  <MessageAttachmentItem
                    key={file.id || file.url || file.publicUrl || i}
                    file={file}
                    interactive={false}
                  />
                ))}
              </div>
            )}

            {/* Prompt Text Bubble — identical styling, dimensions, and rounding to message-list */}
            {promptText && (
              <div className="relative bg-bubble text-bubble-foreground text-[15px] sm:text-[15.5px] leading-relaxed rounded-[25px] sm:rounded-3xl px-4 sm:px-5 py-2.5 sm:py-3 max-w-[85%] sm:max-w-[75%] whitespace-pre-wrap select-text break-words">
                {promptText}
              </div>
            )}
          </div>
          <div className="absolute bottom-0 inset-x-0 h-[25%] min-h-[95px] sm:min-h-[105px] pointer-events-none bg-gradient-to-t from-background via-background/90 to-transparent" />
          <span className="absolute right-5 sm:right-6 bottom-4 sm:bottom-5 text-2xl font-bold text-foreground tracking-tight pointer-events-none select-none">
            CloseAI
          </span>
        </div>

        {/* Warning / Info Box — from delete-modal style */}
        <div className="w-full flex items-start gap-2.5 p-3 rounded-2xl bg-secondary text-left text-xs text-muted-foreground">
          <AlertTriangle className="w-5 h-5 shrink-0 text-muted-foreground mt-0.5" />
          <span className="leading-normal">
            This will permanently delete this prompt, any attached files, and its associated response.
          </span>
        </div>

        {/* Action Buttons — Stacked Full-Width Pills */}
        <div className="w-full space-y-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
            className={cn(
              "w-full h-10 rounded-full bg-red-600 text-white font-semibold text-sm hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-all cursor-pointer select-none",
              isGuest
                ? "dark:focus-visible:ring-offset-[#303030]"
                : "dark:focus-visible:ring-offset-card"
            )}
          >
            Delete message
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={cn(
              "w-full h-10 rounded-full border border-border/80 bg-transparent text-foreground font-normal text-sm hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-all cursor-pointer select-none",
              isGuest
                ? "dark:focus-visible:ring-offset-[#303030]"
                : "dark:focus-visible:ring-offset-card"
            )}
          >
            Cancel
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
