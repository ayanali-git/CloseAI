"use client";

import { LoadingButtonLabel } from "@/components/ui/button";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useAuth } from "@/hooks/use-auth";
import { useModalTheme } from "@/hooks/use-modal-theme";
import {
  DictationButton,
  useDictation,
  useTextareaScrollMask,
} from "@/components/ui/textarea";
import toast from "@/lib/toast";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { AnimatedArrowUpRight, AnimatedPlusCheck } from "@/components/ui/animated";

export const REPORT_BUG_CATEGORIES = [
  "Bug",
  "Bad result",
  "Good result",
  "Safety check",
  "Research failure",
  "Other",
] as const;

export type ReportBugCategory = (typeof REPORT_BUG_CATEGORIES)[number];

export interface ReportBugModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Force guest or authenticated styling variant. If omitted, deduced from auth state */
  isGuest?: boolean;
  /** Optional initial pre-selected category */
  initialCategory?: ReportBugCategory | string;
  /** When true, always render as centered modal (not bottom sheet on mobile) */
  forceModal?: boolean;
}

export function openReportBugModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-report-bug-modal"));
  }
}

export function ReportBugModal({
  open,
  onOpenChange,
  isGuest: isGuestProp,
  initialCategory,
  forceModal,
}: ReportBugModalProps) {
  const { user, loading } = useAuth();
  const { isGuest } = useModalTheme(isGuestProp, open);

  // Single-select category: only one active at a time
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { scrollMaskClass, updateScrollMask } = useTextareaScrollMask(
    textareaRef,
    [details, open]
  );
  const { isListening, dictationEnabled, toggleDictation, stopDictation } =
    useDictation({
      value: details,
      onChange: setDetails,
      disabled: !open || isSubmitting,
    });

  // Sync / reset form when modal opens or closes
  useEffect(() => {
    if (open) {
      setSelectedCategory(initialCategory || null);
      setDetails("");
      setIsSubmitting(false);
    } else {
      setSelectedCategory(null);
      setDetails("");
      setIsSubmitting(false);
    }
  }, [open, initialCategory]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
  };

  const isSubmitEnabled = details.trim().length > 0;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isSubmitEnabled || isSubmitting) return;

    stopDictation();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selectedCategory,
          categories: selectedCategory ? [selectedCategory] : [],
          details: details.trim(),
          isGuest,
          email: user?.email || null,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit feedback");
      }

      toast.success("Thank you for your feedback!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(
        err?.message || "Failed to submit feedback. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={["auto"]}
      maxSnap={0.96}
      forceModal={forceModal}
      className={cn(
        "max-w-[480px] bg-white border border-border/80 dark:border-none",
        isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
      )}
    >
      <div className="flex flex-col space-y-4 pt-1 pb-2">
        {/* Header: Title & Close Button */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground select-none">
            Share feedback
          </h2>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={cn(
              "hidden min-[1280px]:flex w-10 h-10 items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
              "focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
              isGuest
                ? "rounded-full hover:bg-secondary dark:hover:bg-[#404040] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                : "rounded-xl hover:bg-secondary dark:hover:bg-[#404040] focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]"
            )}
            style={{ outline: "none" }}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills (Single selection, zero size increase on select) */}
        <div className="flex flex-wrap gap-2 select-none">
          {REPORT_BUG_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={cn(
                  "group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-base sm:text-sm font-normal transition-colors cursor-pointer outline-none select-none border focus:outline-none active:outline-none focus:ring-0 active:ring-0",
                  "focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                  isGuest
                    ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                    : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
                  isSelected
                    ? "bg-foreground text-background border-foreground dark:bg-white dark:text-background dark:border-white"
                    : cn(
                        isGuest
                          ? "text-foreground border-border/80 dark:border-white/10 dark:bg-[#303030] hover:bg-secondary dark:hover:bg-[#404040]"
                          : "text-foreground border-border/80 bg-white dark:bg-[#101010] hover:bg-secondary dark:hover:bg-[#404040]"
                      )
                )}
                style={{ outline: "none" }}
              >
                <AnimatedPlusCheck
                  checked={isSelected}
                  size={20}
                  className={cn(
                    "shrink-0 transition-colors",
                    isSelected
                      ? "text-foreground dark:text-background"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Textarea */}
        <div
          className={cn(
            "flex flex-col w-full min-h-[140px] max-h-[260px] rounded-2xl rounded-br-[4px] transition-colors resize-y overflow-hidden border",
            isGuest
              ? "bg-transparent border-border/80 dark:border-white/10"
              : "bg-white dark:bg-[#101010] border-border/80"
          )}
        >
          <textarea
            ref={textareaRef}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            onScroll={updateScrollMask}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="What happened?"
            rows={3}
            className={cn(
              "w-full flex-1 min-h-[76px] p-3 pb-1 bg-transparent text-sm sm:text-base leading-relaxed text-foreground placeholder:text-foreground outline-none border-0 resize-none",
              scrollMaskClass
            )}
          />
          {dictationEnabled && (
            <div className="flex items-center justify-end px-3 pb-3 pt-1 shrink-0">
              <DictationButton
                isListening={isListening}
                onToggle={toggleDictation}
                disabled={!open || isSubmitting}
                size="lg"
                tone={isGuest ? "guest" : "default"}
                preserveFocus
              />
            </div>
          )}
        </div>

        {/* Disclaimer / Subtext */}
        <p className="text-sm text-muted-foreground select-none leading-normal">
          Your feedback can be used to improve CloseAI.{" "}
          <Link
            href="/support/help-center"
            className={cn(
              "text-foreground hover:opacity-90 rounded-full",
              "transition-colors cursor-pointer outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
              isGuest
                ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]"
            )}
            style={{ outline: "none" }}
          >
            <span>Learn more</span>
          </Link>
        </p>

        {/* Action Button: Full-width Submit */}
        <div className="w-full pt-1">
          <button
            type="button"
            disabled={!isSubmitEnabled || isSubmitting}
            onClick={handleSubmit}
            className={cn(
              "w-full h-10 rounded-full font-medium text-sm sm:text-base transition-colors select-none flex items-center justify-center outline-none focus:outline-none active:outline-none focus:ring-0 active:ring-0",
              "focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
              isGuest
                ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
              !isSubmitEnabled || isSubmitting
                ? cn(
                    "cursor-not-allowed opacity-60",
                    isGuest
                      ? "bg-secondary dark:bg-[#404040] text-muted-foreground"
                      : "bg-secondary dark:bg-[#303030] text-muted-foreground"
                  )
                : cn(
                    "cursor-pointer hover:opacity-90 active:opacity-60",
                    "bg-foreground text-foreground dark:bg-white dark:text-background"
                  )
            )}
            style={{ outline: "none" }}
          >
            <LoadingButtonLabel loading={isSubmitting}>Submit feedback</LoadingButtonLabel>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

export default ReportBugModal;
