"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedComingSoonText } from "@/components/ui/animated";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const options = [
  { label: "Chat", feedback: "Coming", description: "Ask questions with your files, images, and more" },
  { label: "Work", feedback: "Soon", description: "Get tasks done with your files, images, and more" },
];

export function ChatWorkPill() {
  const pillRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const selected = preview ?? "Chat";
  const showComingSoon = preview !== null;

  useEffect(() => {
    if (!showComingSoon) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!pillRef.current?.contains(event.target as Node)) setPreview(null);
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [showComingSoon]);

  return (
    <div
      ref={pillRef}
      role="group"
      aria-label="Chat and Work"
      className="pointer-events-auto relative mx-1 flex h-10 w-60 select-none rounded-full border border-border/80 dark:border-none bg-white text-sm font-normal dark:bg-[#101010]"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPreview(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full bg-background border border-border/80 motion-safe:transition-transform motion-safe:duration-300",
          selected === "Work" && "translate-x-full"
        )}
      />
      {options.map(({ label, feedback, description }) => (
        <Tooltip key={label} open={showComingSoon ? false : undefined}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={label}
              aria-pressed={selected === label}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                setPreview(label);
              }}
              className={cn(
                "relative flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                selected === label ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <AnimatedComingSoonText
                label={label}
                comingSoonText={feedback}
                isHovered={showComingSoon}
                align="center"
                className="motion-reduce:hidden"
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
