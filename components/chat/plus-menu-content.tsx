"use client";

import React, { useRef } from "react";
import {
  Brain,
  Check,
  Paperclip,
  Globe,
  Image as ImageIcon,
  Files,
  Images,
} from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { AnimatedComingSoonText, OverflowMarquee } from "@/components/ui/animated";

function PlusMenuItem({ className, ...props }: React.ComponentPropsWithoutRef<typeof DropdownMenuItem>) {
  return (
    <DropdownMenuItem
      {...props}
      useRadixHighlight
      data-plus-menu-item
      className={cn(className, "transition-none")}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") event.currentTarget.focus({ preventScroll: true });
      }}
    />
  );
}

export interface PlusMenuContentProps {
  onAddFiles: () => void;
  onAddPhotos?: () => void;
  thinkMode: boolean;
  onToggleThink: () => void;
  disableAttach?: boolean;
  isGuest?: boolean;
  onOpenLoginModal?: (options?: { description?: string; title?: string }) => void;
  onOpenWebSearchModal?: (options?: { description?: string; title?: string }) => void;
  onOpenAdvancedFeaturesModal?: (options?: { description?: string; title?: string }) => void;
}

function MenuDescription({ text, className }: { text: string; className?: string }) {
  return (
    <OverflowMarquee
      text={text}
      className={cn("text-xs sm:text-sm font-normal text-muted-foreground", className)}
    />
  );
}

const guestTools = [
  { label: "Attach files", description: "Upload files", icon: Files },
  { label: "Create images", description: "Turn prompts into images", icon: ImageIcon },
  { label: "Web search", description: "Find real-time detailed info", icon: Globe },
  { label: "Think mode", description: "Get efficient responses", icon: Brain },
];

function GuestToolItem({ tool, onLogin }: { tool: (typeof guestTools)[number]; onLogin: () => void }) {
  const loginLabel = useRef<HTMLSpanElement>(null);
  const Icon = tool.icon;

  return (
    <PlusMenuItem
      textValue={tool.label}
      aria-label={`Log in to use ${tool.label}`}
      aria-haspopup="dialog"
      className="gap-2 rounded-xl font-medium whitespace-nowrap cursor-default dark:data-[highlighted]:bg-[#404040]"
      onPointerUp={(event) => {
        // Require a click, including when the pointer was pressed on another row.
        event.preventDefault();
      }}
      onClick={(event) => {
        // Radix sends a click with zero detail for keyboard activation.
        if (event.detail > 0 && event.target !== loginLabel.current) event.preventDefault();
      }}
      onSelect={onLogin}
    >
      <Icon className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground shrink-0" />
      <span>{tool.label}</span>
      <MenuDescription text={tool.description} />
      <span ref={loginLabel} className="ml-auto -my-2 hidden shrink-0 cursor-pointer py-2 text-xs font-medium hover:opacity-90 group-data-[highlighted]:block sm:text-sm">
        Log in
      </span>
    </PlusMenuItem>
  );
}

export function PlusMenuContent({
  onAddFiles,
  onAddPhotos,
  thinkMode,
  onToggleThink,
  disableAttach = false,
  isGuest = false,
  onOpenLoginModal,
  onOpenWebSearchModal,
  onOpenAdvancedFeaturesModal,
}: PlusMenuContentProps) {
  // Unauthorized / Guest User Menu
  if (isGuest) {
    return (
      <div className="space-y-0.5 p-0.5">
        {/* 1. Attach photos */}
        <PlusMenuItem
          onClick={onAddPhotos}
          className="flex items-center gap-2 px-3 py-2 text-base rounded-xl font-medium cursor-pointer text-foreground transition-colors outline-none whitespace-nowrap text-left dark:data-[highlighted]:bg-[#404040]"
        >
          <Images className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground shrink-0" />
          <span>Attach photos</span>
          <MenuDescription text="Upload photos" />
        </PlusMenuItem>

        <div className="px-3 pb-1 pt-2 text-xs sm:text-sm font-medium text-muted-foreground select-none">
          Log in to use
        </div>
        
        {guestTools.map((tool) => (
          <GuestToolItem
            key={tool.label}
            tool={tool}
            onLogin={() => {
              const openModal = onOpenLoginModal ??
                (tool.label === "Web search" ? onOpenWebSearchModal : onOpenAdvancedFeaturesModal);
              openModal?.({ description: `To continue with ${tool.label}` });
            }}
          />
        ))}
      </div>
    );
  }

  // Default Main View
  return (
    <div className="space-y-0.5">
      {/* Button 1: Attach anything */}
      <PlusMenuItem
        onClick={disableAttach ? (e: any) => e.preventDefault() : onAddFiles}
        className={cn(
          "group flex items-center gap-2 px-3 py-2 text-base rounded-xl font-medium transition-colors outline-none whitespace-nowrap text-left",
          disableAttach
            ? "cursor-not-allowed opacity-60 select-none text-muted-foreground"
            : "cursor-pointer text-foreground"
        )}
      >
        <Paperclip className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground transition-colors shrink-0" />
        {disableAttach ? (
          <AnimatedComingSoonText label="Attach anything" comingSoonText="Coming soon" className="shrink-0" />
        ) : (
          <span className="whitespace-nowrap font-medium">Attach anything</span>
        )}
        <MenuDescription text="Upload photos or files" />
      </PlusMenuItem>

      {/* Button 2: Create images */}
      <PlusMenuItem
        onSelect={(e) => e.preventDefault()}
        onClick={(e) => e.preventDefault()}
        className="group flex items-center gap-2 px-3 py-2 text-base rounded-xl font-medium cursor-not-allowed opacity-60 text-foreground transition-colors outline-none whitespace-nowrap text-left"
      >
        <ImageIcon className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground transition-colors shrink-0" />
        <AnimatedComingSoonText
          label="Create images"
          comingSoonText="Coming soon"
          className="shrink-0"
        />
        <MenuDescription text="Turn prompts into images" />
      </PlusMenuItem>

      {/* Button 3: Web search */}
      <PlusMenuItem
        onSelect={(e) => e.preventDefault()}
        onClick={(e) => e.preventDefault()}
        className="group flex items-center gap-2 px-3 py-2 text-base rounded-xl font-medium cursor-not-allowed opacity-60 text-foreground transition-colors outline-none whitespace-nowrap text-left"
      >
        <Globe className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground transition-colors shrink-0" />
        <AnimatedComingSoonText
          label="Web search"
          comingSoonText="Coming soon"
          className="shrink-0"
        />
        <MenuDescription text="Find real-time detailed info" />
      </PlusMenuItem>

      <PlusMenuItem
        role="menuitemcheckbox"
        aria-checked={thinkMode}
        textValue="Think"
        onSelect={onToggleThink}
        className="gap-2 rounded-xl font-medium whitespace-nowrap"
      >
        <Brain className="w-5 h-5 text-muted-foreground group-data-[highlighted]:text-foreground shrink-0" />
        <span>Think mode</span>
        <MenuDescription text="Get efficient responses" />
        {thinkMode && <Check aria-hidden="true" className="ml-auto h-5 w-5 shrink-0" />}
      </PlusMenuItem>
    </div>
  );
}

export default PlusMenuContent;
