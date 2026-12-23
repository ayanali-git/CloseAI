"use client";

import React, { useRef, useEffect, useLayoutEffect, useState, useCallback } from "react";
import {
  Plus,
  ArrowUp,
  X,
  Mic,
  MicOff,
  Brain,
  FileText,
  Code,
  Image as ImageIcon,
  Film,
  Music,
  Loader,
  Sparkles,
  Paperclip,
  Square,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useDropzone } from "react-dropzone";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  MenuScrollArea,
} from "@/components/ui/dropdown-menu";
import ModelSelector, { DEFAULT_VARIANT, VARIANTS, supportsFast, type Speed } from "@/components/ui/model-selector";
import { PlusMenuContent } from "./plus-menu-content";
import { FilePreviewModal } from "@/components/modals/file-preview-modal";
import { ImagePreview } from "@/components/modals/image-preview-modal";
import { TemporaryChatDashedBorder } from "@/components/chat/message-list";
import { isTemporaryChatParam } from "@/lib/temporary-chat";
import { getFileIconInfo } from "@/lib/file-utils";
import { cn } from "@/lib/utils";
import toast from "@/lib/toast";
import {
  getDictationEnabled,
  PREFERENCE_EVENT,
} from "@/lib/user-preferences";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface ChatInputProps {
  message: string;
  onMessageChange: (msg: string) => void;
  onSend: () => void;
  onStop?: () => void;
  uploadedFiles: File[];
  onFilesChange: (files: File[]) => void;
  isTyping: boolean;
  isUploading: boolean;
  centered?: boolean;
  showDisclaimer?: boolean;
  children?: React.ReactNode;
  selectedModel?: string;
  onModelChange?: (model: string) => void;
  variant?: number;
  onVariantChange?: (index: number) => void;
  selectedTier?: number;
  onTierChange?: (tier: number) => void;
  speed?: Speed;
  onSpeedChange?: (speed: Speed) => void;
  thinkMode?: boolean;
  onThinkModeChange?: (enabled: boolean) => void;
  placeholder?: string;
  disableAttach?: boolean;
  isGuest?: boolean;
  isTemporary?: boolean;
  isWelcomeScreen?: boolean;
  className?: string;
  onOpenLoginModal?: (options?: { description?: string; title?: string }) => void;
  onOpenWebSearchModal?: (options?: { description?: string; title?: string }) => void;
  onOpenAdvancedFeaturesModal?: (options?: { description?: string; title?: string }) => void;
}

/** preview card with thumbnail or code icon */
function FilePreviewCard({
  file,
  onRemove,
  onPreview,
  isGuest = false,
}: {
  file: File;
  onRemove: () => void;
  onPreview?: () => void;
  isGuest?: boolean;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const isImage =
    file.type.startsWith("image/") ||
    /\.(jpg|jpeg|png|webp|gif|svg|bmp|ico|avif)$/i.test(file.name);

  useEffect(() => {
    if (isImage) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [file, isImage]);

  const { Icon, label, colorClass, badgeBg } = getFileIconInfo(file);

  // For images: show ONLY preview without details
  if (isImage) {
    return (
      <div
        className="relative group inline-block select-none"
        title="Preview image"
      >
        <ImagePreview src={imageUrl || ""} alt={file.name}>
          <div className="w-14 h-12 sm:h-16 rounded-xl overflow-hidden bg-neutral-100 dark:bg-[#262626] flex items-center justify-center shrink-0 hover:opacity-90 transition-all cursor-pointer">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={file.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Icon className="w-5 h-5 text-muted-foreground hover:text-foreground" />
            )}
          </div>
        </ImagePreview>
        {/* Remove button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            "absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full border text-muted-foreground hover:text-foreground hover:bg-secondary flex items-center justify-center cursor-pointer transition-transform z-10",
            isGuest
              ? "bg-white dark:bg-[#303030] dark:hover:bg-[#404040] border-border/80 dark:border-white/10"
              : "bg-white dark:bg-[#101010] dark:hover:bg-[#202020] border-border/80"
          )}
          title="Remove image"
          aria-label="Remove image"
        >
          <X className="w-2.5 h-2.5 stroke-[2]" />
        </button>
      </div>
    );
  }

  // For non-image files: show full details (file icon, name, type)
  return (
    <div
      onClick={onPreview}
      className={cn(
        "relative group flex items-center gap-2 hover:bg-secondary border border-border/80 dark:border-none rounded-2xl p-2.5 text-foreground min-w-0 cursor-pointer select-none transition-colors",
        isGuest
          ? "bg-white dark:bg-[#303030] dark:hover:bg-[#404040]"
          : "bg-white dark:bg-[#101010] dark:hover:bg-[#202020]"
      )}
      title="Preview file"
    >
      {/* File type icon */}
      <div className="w-10 h-10 rounded-xl overflow-hidden border border-border/80 dark:border-none flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" weight="fill" />
      </div>

      {/* File info */}
      <div className="flex flex-col min-w-0 pr-0.5 justify-center">
        <span className="text-[14.5px] font-normal text-foreground truncate max-w-[140px] sm:max-w-[180px] leading-tight">
          {file.name}
        </span>
      </div>

      {/* Remove button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className={cn(
          "absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full border text-muted-foreground hover:text-foreground hover:bg-secondary flex items-center justify-center cursor-pointer transition-transform z-10",
          isGuest
            ? "bg-white dark:bg-[#303030] dark:hover:bg-[#404040] border-border/80 dark:border-white/10"
            : "bg-white dark:bg-[#101010] dark:hover:bg-[#202020] border-border/80"
        )}
        title="Remove file"
        aria-label="Remove file"
      >
        <X className="w-2.5 h-2.5 stroke-[2]" />
      </button>
    </div>
  );
}

export function useComposerModel() {
  const [selection, setSelection] = useState("Default");
  const [variant, setVariant] = useState(DEFAULT_VARIANT);
  const [effort, setEffort] = useState(0);
  const [speed, setSpeed] = useState<Speed>("Standard");
  const [thinkMode, setThinking] = useState(false);
  const automatic = selection === "Default";
  const selectedModel = automatic ? VARIANTS[variant].model : selection;
  const tier = automatic ? VARIANTS[variant].tier : effort;
  const pendingModel = { model: selectedModel, selection, tier, speed };

  function setThinkMode(enabled: boolean) {
    setThinking(enabled);
    if (enabled) setSpeed("Standard");
  }

  function restoreModel(data: typeof pendingModel) {
    const next = data.selection ?? data.model;
    const index = VARIANTS.findIndex((v) => v.model === data.model && v.tier === data.tier);
    const restored = index < 0 ? DEFAULT_VARIANT : index;
    setSelection(next);
    setVariant(restored);
    setEffort(data.tier ?? 0);
    setSpeed(supportsFast(next, restored) ? data.speed ?? "Standard" : "Standard");
  }

  return {
    selectedModel, pendingModel, restoreModel, thinkMode, setThinkMode,
    composerProps: {
      selectedModel: selection,
      variant,
      onVariantChange(index: number) {
        setVariant(index);
        if (!supportsFast("Default", index) && speed === "Fast") setSpeed("Standard");
      },
      onModelChange(next: string) {
        setSelection(next);
        if (next === "Gemini 3.8 flash") setSpeed("Standard");
        if (next === "Default") {
          setVariant(DEFAULT_VARIANT);
          setSpeed("Standard");
        } else if (automatic) {
          setEffort(tier);
        }
      },
      selectedTier: tier,
      onTierChange(next: number) {
        setEffort(next);
      },
      speed,
      onSpeedChange(next: Speed) {
        if (next === "Fast" && !supportsFast(selection, variant)) return;
        setSpeed(next);
        if (next === "Fast") setThinking(false);
      },
      thinkMode,
      onThinkModeChange: setThinkMode,
    },
  };
}

export function ChatInput({
  message,
  onMessageChange,
  onSend,
  onStop,
  uploadedFiles,
  onFilesChange,
  isTyping,
  isUploading,
  centered = false,
  showDisclaimer = false,
  children,
  selectedModel = "Gemini 3.8 flash",
  onModelChange,
  variant = DEFAULT_VARIANT,
  onVariantChange,
  selectedTier = 4,
  onTierChange,
  speed = "Standard",
  onSpeedChange,
  thinkMode = false,
  onThinkModeChange,
  placeholder = "Ask anything",
  disableAttach = false,
  isGuest = false,
  isTemporary,
  isWelcomeScreen: _isWelcomeScreen,
  className,
  onOpenLoginModal,
  onOpenWebSearchModal,
  onOpenAdvancedFeaturesModal,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const leftActionsRef = useRef<HTMLDivElement>(null);
  const rightActionsRef = useRef<HTMLDivElement>(null);
  const guestCompactWidthRef = useRef<{
    contentW: number;
    pillW: number;
    isSm: boolean;
    dictation: boolean;
  } | null>(null);
  const plusButtonRef = useRef<HTMLButtonElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [isMultiLine, setIsMultiLine] = useState(false);
  const [isFullyExpanded, setIsFullyExpanded] = useState(false);
  const [plusMenuLayout, setPlusMenuLayout] = useState<{
    width: number;
    maxHeight: number;
    sideOffset: number;
    alignOffset: number;
  }>();
  const [isPlusTooltipOpen, setIsPlusTooltipOpen] = useState(false);
  const plusHoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [dictationEnabled, setDictationEnabled] = useState(true);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isGuestMode = Boolean(isGuest || pathname === "/gc" || pathname?.startsWith("/gc/"));
  const effectiveIsTemporary = !isGuestMode && (isTemporary ?? isTemporaryChatParam(searchParams));

  useEffect(() => {
    const syncDictation = () => setDictationEnabled(getDictationEnabled());
    syncDictation();
    window.addEventListener(PREFERENCE_EVENT, syncDictation);
    window.addEventListener("storage", syncDictation);
    return () => {
      window.removeEventListener(PREFERENCE_EVENT, syncDictation);
      window.removeEventListener("storage", syncDictation);
    };
  }, []);

  useEffect(() => {
    if (!dictationEnabled && isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          /* ignore */
        }
      }
      setIsListening(false);
    }
  }, [dictationEnabled, isListening]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      onFilesChange([...uploadedFiles, ...acceptedFiles]);
    },
    noClick: true,
    noKeyboard: true,
  });

  // Check if content is bigger (e.g. 5-10 lines or one-two paragraphs)
  const lineCount = (message || "").split("\n").length;
  const isBigContent =
    (lineCount >= 4 && message.trim().length > 0) ||
    (message && message.trim().length >= 180) ||
    ((message || "").includes("\n") && (message || "").trim().length >= 80) ||
    isFullyExpanded;

  const isTextMultiLine = Boolean(
    message && (message.includes("\n") || isMultiLine)
  );

  const isExpandedLayout =
    isFullyExpanded || uploadedFiles.length > 0 || isTextMultiLine;
  const isCompactGuest = isGuestMode && !isExpandedLayout;

  // Dynamic max height based on viewport
  const getDynamicMaxHeight = useCallback(() => {
    if (typeof window === "undefined") return 180;
    const vh = window.innerHeight;
    const isMobile = window.innerWidth < 640;
    const hasFiles = uploadedFiles.length > 0;

    if (isFullyExpanded) {
      if (isMobile) {
        return hasFiles
          ? Math.min(220, Math.max(140, Math.floor(vh * 0.32)))
          : Math.min(280, Math.max(160, Math.floor(vh * 0.40)));
      }
      return hasFiles
        ? Math.min(360, Math.max(220, Math.floor(vh * 0.42)))
        : Math.min(440, Math.max(260, Math.floor(vh * 0.50)));
    }

    // Normal max height (when typing or pasting big content)
    // Kept compact so the upper welcome screen text never hides behind the header!
    if (isMobile) {
      return hasFiles
        ? Math.min(130, Math.max(90, Math.floor(vh * 0.18)))
        : Math.min(150, Math.max(100, Math.floor(vh * 0.22)));
    }
    return hasFiles
      ? Math.min(180, Math.max(120, Math.floor(vh * 0.24)))
      : Math.min(210, Math.max(140, Math.floor(vh * 0.28)));
  }, [isFullyExpanded, uploadedFiles.length]);

  const overflowTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const updateScrollMask = useCallback(() => {
    const el = textareaRef.current;
    const overflow = el ? el.scrollHeight - el.clientHeight : 0;
    const scrollTop = el?.scrollTop ?? 0;
    setIsOverflowing(overflow > 1);
    setCanScrollUp(overflow > 1 && scrollTop > 1);
    setCanScrollDown(overflow > 1 && overflow - scrollTop > 1);
  }, []);

  // Compute the 1-row compact textarea content width for guest mode so collapse checks match the narrower row
  const getGuestCompactContentWidth = useCallback(() => {
    if (typeof window === "undefined") return 0;

    const isSm = window.innerWidth >= 640;
    const currentPillW = pillRef.current?.clientWidth ?? 0;
    const cached = guestCompactWidthRef.current;

    if (
      cached &&
      cached.contentW > 0 &&
      cached.isSm === isSm &&
      cached.dictation === dictationEnabled &&
      Math.abs(cached.pillW - currentPillW) < 1
    ) {
      return cached.contentW;
    }

    if (pillRef.current && leftActionsRef.current && rightActionsRef.current) {
      const leftW =
        leftActionsRef.current.getBoundingClientRect().width +
        (isExpandedLayout ? (isSm ? 4 : 2) : 0);
      const rightW = rightActionsRef.current.getBoundingClientRect().width;
      const pillPaddingX = 8; // p-1
      const flexGaps = isSm ? 16 : 8; // gap-x-1 sm:gap-x-2 across 3 flex children
      const textareaPadX = isSm ? 8 : 4; // px-0.5 sm:px-1 in compact mode
      const computedW =
        currentPillW - pillPaddingX - flexGaps - leftW - rightW - textareaPadX;
      if (computedW > 0) {
        return computedW;
      }
    }

    return cached?.contentW ?? 0;
  }, [dictationEnabled, isExpandedLayout]);

  // Auto-resize textarea height dynamically
  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;

    if (isGuestMode && !isExpandedLayout && typeof window !== "undefined") {
      const elStyles = getComputedStyle(el);
      const elPadX =
        (parseFloat(elStyles.paddingLeft) || 0) +
        (parseFloat(elStyles.paddingRight) || 0);
      const measuredCompactContentW = el.getBoundingClientRect().width - elPadX;
      if (measuredCompactContentW > 0) {
        guestCompactWidthRef.current = {
          contentW: measuredCompactContentW,
          pillW: pillRef.current?.clientWidth ?? 0,
          isSm: window.innerWidth >= 640,
          dictation: dictationEnabled,
        };
      }
    }

    // When message is completely empty (no text and no newlines), collapse to 1 row
    if (!message || message === "") {
      el.style.transition = "height 0.2s cubic-bezier(0.16, 1, 0.3, 1)";
      el.style.height = "26px";
      el.style.overflowY = "hidden";
      el.scrollTop = 0;
      setIsMultiLine(false);
      if (isFullyExpanded) setIsFullyExpanded(false);
      updateScrollMask();
      return;
    }

    // Reset height temporarily to measure scrollHeight accurately without CSS transition interference
    el.style.transition = "none";
    el.style.height = "auto";
    const scrollH = el.scrollHeight;

    // Count lines to guarantee every Shift+Enter (including empty newlines) expands height
    const lines = message.split("\n");
    const lineCount = lines.length;
    // 1 line = 26px; each additional line adds ~26px
    const lineBasedH = lineCount <= 1 ? 26 : 26 + (lineCount - 1) * 26;
    const dynamicH = Math.max(scrollH, lineBasedH, 26);

    const maxH = getDynamicMaxHeight();

    if (dynamicH > 34 || message.includes("\n")) {
      setIsMultiLine(true);
      if (dynamicH > maxH) {
        el.style.height = `${maxH}px`;
        el.style.overflowY = "auto";
      } else {
        el.style.height = `${dynamicH}px`;
        el.style.overflowY = "hidden";
        el.scrollTop = 0;
      }
    } else {
      el.style.height = "26px";
      el.style.overflowY = "hidden";
      el.scrollTop = 0;

      if (isGuestMode) {
        if (isExpandedLayout) {
          // Collapse back to 1-row guest pill only when text also fits on 1 line at the narrower compact width
          const compactContentW = getGuestCompactContentWidth();
          if (compactContentW > 0 && !isFullyExpanded) {
            const testW = Math.max(40, compactContentW - 2);
            const prevWidth = el.style.width;
            const prevBoxSizing = el.style.boxSizing;
            const prevPadLeft = el.style.paddingLeft;
            const prevPadRight = el.style.paddingRight;
            el.style.boxSizing = "content-box";
            el.style.paddingLeft = "0px";
            el.style.paddingRight = "0px";
            el.style.width = `${testW}px`;
            el.style.height = "auto";
            const compactScrollH = el.scrollHeight;
            el.style.width = prevWidth;
            el.style.boxSizing = prevBoxSizing;
            el.style.paddingLeft = prevPadLeft;
            el.style.paddingRight = prevPadRight;
            el.style.height = "26px";

            if (compactScrollH <= 34) {
              setIsMultiLine(false);
            }
          }
        } else {
          setIsMultiLine(false);
        }
      } else {
        // Avoid oscillation when text wraps in narrower layout but fits 1 line in wider layout
        if (!message || message.length < 45) {
          setIsMultiLine(false);
        }
      }
    }
    updateScrollMask();
    requestAnimationFrame(updateScrollMask);
  }, [
    message,
    isFullyExpanded,
    getDynamicMaxHeight,
    updateScrollMask,
    isGuestMode,
    isExpandedLayout,
    dictationEnabled,
    getGuestCompactContentWidth,
  ]);

  useIsomorphicLayoutEffect(() => {
    adjustHeight();
  }, [adjustHeight]);

  useEffect(() => {
    const handleResize = () => {
      adjustHeight();
      updateScrollMask();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [adjustHeight, updateScrollMask]);

  useEffect(() => {
    if (!isGuestMode || !pillRef.current || typeof ResizeObserver === "undefined") {
      return;
    }
    let lastWidth = pillRef.current.clientWidth;
    const observer = new ResizeObserver(() => {
      const nextWidth = pillRef.current?.clientWidth ?? 0;
      if (Math.abs(nextWidth - lastWidth) >= 1) {
        lastWidth = nextWidth;
        adjustHeight();
      }
    });
    observer.observe(pillRef.current);
    return () => observer.disconnect();
  }, [isGuestMode, adjustHeight]);

  useEffect(() => {
    updateScrollMask();
  }, [message, isFullyExpanded, isExpandedLayout, updateScrollMask]);

  const updateMenuPosition = useCallback(() => {
    if (!pillRef.current || !plusButtonRef.current) return;

    const pillRect = pillRef.current.getBoundingClientRect();
    const buttonRect = plusButtonRef.current.getBoundingClientRect();
    const viewportTop = window.visualViewport?.offsetTop ?? 0;
    const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const gap = 10;
    const topBoundary = Math.max(viewportTop, headerBottom) + gap;
    // A tall draft can leave less than one padded menu row above the composer.
    const minMenuHeight = 56;
    const anchorTop = pillRect.top - gap - topBoundary >= minMenuHeight
      ? pillRect.top
      : buttonRect.top;

    setPlusMenuLayout({
      width: pillRect.width,
      maxHeight: Math.max(0, anchorTop - gap - topBoundary),
      sideOffset: buttonRect.top - anchorTop + gap,
      alignOffset: getComputedStyle(pillRef.current).direction === "rtl"
        ? buttonRect.right - pillRect.right
        : pillRect.left - buttonRect.left,
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!plusMenuOpen) return;
    updateMenuPosition();

    if (!pillRef.current) return;
    const ro = new ResizeObserver(updateMenuPosition);
    ro.observe(pillRef.current);
    const header = document.querySelector("header");
    if (header) ro.observe(header);
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", updateMenuPosition);
    viewport?.addEventListener("scroll", updateMenuPosition);
    window.addEventListener("resize", updateMenuPosition);
    return () => {
      ro.disconnect();
      viewport?.removeEventListener("resize", updateMenuPosition);
      viewport?.removeEventListener("scroll", updateMenuPosition);
      window.removeEventListener("resize", updateMenuPosition);
    };
  }, [isExpandedLayout, plusMenuOpen, updateMenuPosition]);

  // Speech Recognition (Web Speech API)
  const toggleDictation = async () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    try {
      // First prompt for microphone permission if needed
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch (err: any) {
      console.error("Microphone access error:", err);
      toast.error("Microphone access denied. Please allow microphone permission in your browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || "en-US";

      const baseText = message.trim();

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const updated = baseText ? `${baseText} ${transcript}` : transcript;
        onMessageChange(updated);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== "no-speech") {
          setIsListening(false);
          if (event.error === "not-allowed") {
            toast.error("Microphone permission denied.");
          }
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
      toast.success("Listening");
    } catch (err: any) {
      console.error("Failed to start speech recognition:", err);
      toast.error("Could not start speech recognition.");
      setIsListening(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (plusHoverTimerRef.current) clearTimeout(plusHoverTimerRef.current);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && isFullyExpanded) {
      e.preventDefault();
      setIsFullyExpanded(false);
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (
        (message.trim() || uploadedFiles.length > 0) &&
        !isTyping &&
        !isUploading
      ) {
        setIsFullyExpanded(false);
        onSend();
      }
    }
  };

  // Support clipboard image pasting (Ctrl+V screenshots/images)
  const handlePaste = (e: React.ClipboardEvent) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const items = clipboardData.items;
    const filesToAdd: File[] = [];

    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/") || item.kind === "file") {
          const file = item.getAsFile();
          if (file) {
            const ext = file.type.split("/")[1] || "png";
            const namedFile =
              file.name && file.name !== "image.png"
                ? file
                : new File([file], `Pasted_Image_${Date.now()}.${ext}`, {
                    type: file.type || "image/png",
                  });
            filesToAdd.push(namedFile);
          }
        }
      }
    }

    if (filesToAdd.length === 0 && clipboardData.files && clipboardData.files.length > 0) {
      for (let i = 0; i < clipboardData.files.length; i++) {
        const file = clipboardData.files[i];
        if (file.type.startsWith("image/")) {
          filesToAdd.push(file);
        }
      }
    }

    if (filesToAdd.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      onFilesChange([...uploadedFiles, ...filesToAdd]);
      toast.success(
        filesToAdd.length === 1
          ? "Image attached from clipboard"
          : `${filesToAdd.length} images attached from clipboard`
      );
      return;
    }

    // Immediately handle long or multiline text paste to expand dynamically and smoothly
    const pastedText = clipboardData.getData("text");
    if (pastedText && (pastedText.includes("\n") || (!isGuestMode && pastedText.length > 25))) {
      setIsMultiLine(true);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...uploadedFiles];
    newFiles.splice(index, 1);
    onFilesChange(newFiles);
  };

  const hasContent = message.trim().length > 0 || uploadedFiles.length > 0;

  const handlePillButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      const btn = e.currentTarget;
      setTimeout(() => {
        btn?.blur();
      }, 0);
    }
  };

  const handleThinkToggle = () => {
    if (isGuest) {
      (onOpenLoginModal ?? onOpenAdvancedFeaturesModal)?.({ description: "To continue with Think mode" });
      return;
    }
    onThinkModeChange?.(!thinkMode);
  };

  const renderPlusButton = () => (
    <DropdownMenu
      modal={false}
      open={plusMenuOpen}
      onOpenChange={(open) => {
        if (open) updateMenuPosition();
        if (plusHoverTimerRef.current) clearTimeout(plusHoverTimerRef.current);
        setIsPlusTooltipOpen(false);
        setPlusMenuOpen(open);
      }}
    >
      <Tooltip open={!plusMenuOpen && isPlusTooltipOpen}>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button
              ref={plusButtonRef}
              type="button"
              disabled={isTyping || isUploading}
              onMouseEnter={() => {
                if (plusMenuOpen) return;
                if (plusHoverTimerRef.current) clearTimeout(plusHoverTimerRef.current);
                plusHoverTimerRef.current = setTimeout(() => {
                  setIsPlusTooltipOpen(true);
                }, 150);
              }}
              onMouseLeave={() => {
                if (plusHoverTimerRef.current) clearTimeout(plusHoverTimerRef.current);
                setIsPlusTooltipOpen(false);
              }}
              onClick={(e) => {
                if (plusHoverTimerRef.current) clearTimeout(plusHoverTimerRef.current);
                setIsPlusTooltipOpen(false);
                (e.currentTarget as HTMLElement)?.blur();
              }}
              onKeyDown={handlePillButtonKeyDown}
              className={cn(
                "w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer",
                "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                isGuest
                  ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                  : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
                plusMenuOpen
                  ? cn("bg-secondary text-foreground", isGuest && "dark:bg-[#404040]")
                  : "text-muted-foreground",
                !plusMenuOpen && !isTyping && !isUploading && (isGuest ? "hover:bg-secondary dark:hover:bg-[#404040] hover:text-foreground" : "hover:bg-secondary hover:text-foreground")
              )}
              aria-label="Attach files and more"
            >
              <Plus className="w-5 h-5" />
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={5} className="text-base">
          Attach and more
        </TooltipContent>
      </Tooltip>

      <DropdownMenuContent
        isGuest={isGuest}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        side="top"
        align="start"
        sideOffset={plusMenuLayout?.sideOffset ?? 8}
        alignOffset={plusMenuLayout?.alignOffset ?? 0}
        avoidCollisions={false}
        collisionPadding={8}
        className="flex min-w-0 max-h-[var(--radix-dropdown-menu-content-available-height)] flex-col select-none"
        style={{
          width: plusMenuLayout?.width,
          maxHeight: plusMenuLayout?.maxHeight,
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        }}
      >
        <MenuScrollArea>
          <PlusMenuContent
            onAddFiles={() => {
              fileInputRef.current?.click();
              setPlusMenuOpen(false);
            }}
            onAddPhotos={() => {
              photoInputRef.current?.click();
              setPlusMenuOpen(false);
            }}
            thinkMode={thinkMode}
            onToggleThink={handleThinkToggle}
            disableAttach={disableAttach}
            isGuest={isGuest}
            onOpenLoginModal={(opts) => {
              setPlusMenuOpen(false);
              onOpenLoginModal?.(opts);
            }}
            onOpenWebSearchModal={(opts) => {
              setPlusMenuOpen(false);
              onOpenWebSearchModal?.(opts);
            }}
            onOpenAdvancedFeaturesModal={(opts) => {
              setPlusMenuOpen(false);
              onOpenAdvancedFeaturesModal?.(opts);
            }}
          />
        </MenuScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const renderThinkButton = (iconOnly = false) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(e) => {
            if (e.detail > 0) e.currentTarget.blur();
            handleThinkToggle();
          }}
          onKeyDown={isGuestMode ? handlePillButtonKeyDown : undefined}
          className={cn(
            "rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer select-none",
            iconOnly
              ? "w-10 h-10 sm:w-10 sm:h-10"
              : "h-10 w-10 md:w-auto md:px-4 gap-2 text-[15px] font-medium",
            "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
            isGuest
              ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
              : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
            thinkMode
              ? "think-active-pill"
              : "text-muted-foreground",
            !isGuestMode && "hover:brightness-110",
            !thinkMode && (isGuest ? "hover:bg-secondary dark:hover:bg-[#404040] hover:text-foreground" : "hover:bg-secondary hover:text-foreground")
          )}
          aria-label="Think mode"
          aria-pressed={isGuestMode ? undefined : thinkMode}
        >
          <Brain aria-hidden="true" className="w-5 h-5 transition-colors" />
          {!iconOnly && <span className="hidden md:inline">Think</span>}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={5} className="text-base">
        {thinkMode && !isGuestMode ? "Turn off think mode" : "Turn on think mode"}
      </TooltipContent>
    </Tooltip>
  );

  const showExpandButton = isExpandedLayout && isBigContent;
  // Keep room for the model label when Think and the long-draft controls are both visible.


  const renderActionDivider = (hideWithDictation = false) => (
    <div
      data-dictation-button={hideWithDictation ? "true" : undefined}
      className={cn(
        "h-5 w-px",
        isGuest ? "bg-border/80 dark:bg-white/10" : "bg-border/80",
        "shrink-0 select-none"
      )}
    />
  );

  const renderExpandButton = () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(e) => {
            (e.currentTarget as HTMLElement)?.blur();
            setIsFullyExpanded((prev) => !prev);
          }}
          onKeyDown={handlePillButtonKeyDown}
          className={cn(
            "w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-muted-foreground transition-all shrink-0 cursor-pointer",
            "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
            isGuest
              ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
              : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
            isGuest
              ? "hover:bg-secondary dark:hover:bg-[#404040] hover:text-foreground"
              : "hover:bg-secondary hover:text-foreground"
          )}
          aria-label={isFullyExpanded ? "Collapse" : "Expand"}
        >
          {isFullyExpanded ? (
            <Minimize2 className="w-5 h-5 sm:w-5 sm:h-5" />
          ) : (
            <Maximize2 className="w-5 h-5 sm:w-5 sm:h-5" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={5} className="text-base">
        {isFullyExpanded ? "Collapse" : "Expand"}
      </TooltipContent>
    </Tooltip>
  );

  const renderSmallScreenThinkGroup = () => (
    <div className="flex sm:hidden items-center gap-2">
      {renderActionDivider()}
      {renderThinkButton(true)}
    </div>
  );

  const renderMicButton = () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          data-dictation-button="true"
          onClick={(e) => {
            (e.currentTarget as HTMLElement)?.blur();
            toggleDictation();
          }}
          onKeyDown={handlePillButtonKeyDown}
          className={cn(
            "w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0",
            "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
            isGuest
              ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
              : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
            isListening
              ? "bg-red-500/15 text-red-500 hover:bg-red-500/25 ring-red-500/30"
              : "text-muted-foreground",
            !isListening && (isGuest ? "hover:bg-secondary dark:hover:bg-[#404040] hover:text-foreground" : "hover:bg-secondary hover:text-foreground")
          )}
          aria-label={isListening ? "Stop dictation" : "Start dictation"}
        >
          {isListening ? (
            <MicOff className="w-5 h-5 text-red-500" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={5} className="text-base">
        {isListening ? "Stop dictation" : "Start dictation"}
      </TooltipContent>
    </Tooltip>
  );

  const renderRightActions = () => (
    <>
      <ModelSelector
        composerRef={pillRef}
        onLoginRequired={isGuestMode ? () => {
          (onOpenLoginModal ?? onOpenAdvancedFeaturesModal)?.({ description: "To continue with Select models" });
        } : undefined}
        model={selectedModel}
        tier={selectedTier}
        fast={speed === "Fast"}
        variant={variant}
        onVariantChange={(index) => onVariantChange?.(index)}
        onTierChange={(tier) => onTierChange?.(tier)}
        onModelChange={(model) => onModelChange?.(model)}
        onFastChange={(fast) => onSpeedChange?.(fast ? "Fast" : "Standard")}
      />
      <div className="hidden sm:flex items-center gap-2">
        {renderThinkButton(true)}
        {dictationEnabled && renderActionDivider()}
      </div>
      {/* Expand (small screens) + Dictate / Mic */}
      {showExpandButton ? (
        <div className={cn("flex items-center", !dictationEnabled && "sm:hidden")}>
          <div className="flex sm:hidden max-[360px]:hidden items-center">
            {renderExpandButton()}
            {dictationEnabled ? renderActionDivider(true) : null}
          </div>
          {dictationEnabled ? renderMicButton() : null}
        </div>
      ) : dictationEnabled ? (
        renderMicButton()
      ) : null}

      {/* Send / Stop Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={(e) => {
              (e.currentTarget as HTMLElement)?.blur();
              if (isTyping) {
                onStop?.();
              } else {
                setIsFullyExpanded(false);
                onSend();
              }
            }}
            onKeyDown={handlePillButtonKeyDown}
            disabled={(!hasContent && !isTyping) || isUploading}
            className={cn(
              "w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors shrink-0",
              "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
              isGuest
                ? "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
                : "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
              isUploading && !isTyping
                ? "bg-secondary text-foreground cursor-wait opacity-90"
                : isTyping || hasContent
                ? "bg-send-btn text-send-btn-foreground cursor-pointer hover:opacity-90 active:opacity-60"
                : "bg-send-btn border border-border/80 dark:border-none text-send-btn-foreground cursor-not-allowed opacity-60"
            )}
            aria-label={isTyping ? "Stop generating" : "Send message"}
          >
            {isTyping ? (
              <Square className="w-5 h-5 fill-current" />
            ) : isUploading ? (
              <Loader className="w-5 h-5 animate-spin text-foreground" />
            ) : (
              <ArrowUp className="w-5 h-5 stroke-[3]" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={5} className="text-base">
          {isTyping ? "Stop generating" : isUploading ? "Uploading files" : "Send message"}
        </TooltipContent>
      </Tooltip>
    </>
  );

  return (
    <div
      className={cn(
        "w-full select-none transition-colors duration-200 relative",
        isGuestMode
          ? "max-w-[820px] mx-auto px-6"
          : centered
          ? "max-w-2xl mx-auto px-6"
          : "max-w-3xl mx-auto px-6",
        className
      )}
    >
      {children}
      <div
        {...getRootProps()}
        ref={pillRef}
        className={cn(
          "relative transition-all duration-200",
          isGuest
            ? "bg-white dark:bg-[#303030]"
            : "bg-white dark:bg-[#101010]",
          effectiveIsTemporary
            ? "border border-transparent"
            : isGuest
            ? "border border-border/80 dark:border-white/10"
            : "border border-border/80",
          "focus-within:text-foreground dark:focus-within:text-foreground",
          isExpandedLayout
            ? "rounded-[25px] sm:rounded-3xl"
            : "rounded-[25px] sm:rounded-[25px]",
          isExpandedLayout
            ? "pt-2.5 px-3 pb-2.5 sm:pt-3 sm:px-3 sm:pb-3"
            : isCompactGuest
            ? "px-3 py-2.5 sm:p-1 min-h-[50px] flex flex-col justify-center"
            : "pt-2.5 px-3 pb-2.5 sm:px-1 sm:py-1 sm:min-h-[50px] sm:flex sm:items-center",
          isDragActive && "ring-2 ring-primary border-primary"
        )}
      >
        {effectiveIsTemporary && (
          <TemporaryChatDashedBorder
            className="-inset-[1px] w-[calc(100%+2px)] h-[calc(100%+2px)]"
            rectClassName={cn(
              "temporary-chat-input-dashed-rect",
              isExpandedLayout && "expanded"
            )}
            rx={isExpandedLayout ? 24 : 26}
            ry={isExpandedLayout ? 24 : 26}
          />
        )}
        <input {...getInputProps()} />
        {/* Attachment Button */}
        <input
          type="file"
          multiple
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => {
            if (e.target.files) {
              onFilesChange([
                ...uploadedFiles,
                ...Array.from(e.target.files),
              ]);
            }
          }}
        />

        {/* Photos Only Input (for guests) */}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          ref={photoInputRef}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              const selected = Array.from(e.target.files).filter((f) =>
                f.type.startsWith("image/")
              );
              if (selected.length > 0) {
                onFilesChange([...uploadedFiles, ...selected]);
                toast.success(
                  selected.length === 1 ? "Photo attached" : `${selected.length} photos attached`
                );
              }
              e.target.value = "";
            }
          }}
        />

        {/* Attached Files Preview —  cards (Image 3) */}
        {uploadedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1 pt-1 pb-2">
            {uploadedFiles.map((file, i) => (
              <FilePreviewCard
                key={i}
                file={file}
                onRemove={() => removeFile(i)}
                onPreview={() => setPreviewFile(file)}
                isGuest={isGuest}
              />
            ))}
          </div>
        )}

        <div className={cn(
          "w-full",
          "grid grid-cols-2 gap-x-2 max-sm:grid-cols-[auto_minmax(0,1fr)]",
          isExpandedLayout ? "gap-y-1" : "gap-y-1.5 sm:flex sm:items-center sm:gap-x-2"
        )}>
          <div className={cn(
            "flex items-center",
            "col-span-2 row-start-1 w-full",
            isExpandedLayout ? "items-start pt-0.5 pb-1" : "px-1.5 sm:order-2 sm:min-w-0 sm:flex-1 sm:px-0"
          )}>
            <div
              className={cn(
                "min-w-0 flex-1",
                isExpandedLayout && "relative overflow-hidden px-1 sm:px-1.5",
                isExpandedLayout && isOverflowing && "scroll-fade-y",
                isExpandedLayout && canScrollUp && "scroll-fade-top",
                isExpandedLayout && canScrollDown && "scroll-fade-bottom"
              )}
            >
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(event) => onMessageChange(event.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onScroll={updateScrollMask}
                placeholder={placeholder}
                rows={1}
                disabled={isTyping || isUploading}
                className={cn(
                  "block w-full min-w-0 resize-none border-0 bg-transparent py-0 text-[16px] leading-[26px] placeholder:text-muted-foreground focus:outline-none focus:ring-0 select-text [overflow-wrap:anywhere] sm:text-[16.5px]",
                  isExpandedLayout
                    ? "px-0"
                    : "h-[26px] overflow-hidden px-0.5 scrollbar-none transition-colors sm:px-1",
                  isExpandedLayout && (isFullyExpanded ? "min-h-[150px] sm:min-h-[300px]" : "min-h-[25px]")
                )}
              />
            </div>
            {showExpandButton && (
              <div className="hidden sm:flex max-[360px]:flex shrink-0 items-center justify-center pl-1 pr-0.5 sm:pr-1">
                {renderExpandButton()}
              </div>
            )}
          </div>
          <div
            ref={leftActionsRef}
            className={cn(
              "col-start-1 row-start-2 flex items-center justify-self-start gap-2",
              !isExpandedLayout && "pl-0.5 sm:order-1 sm:shrink-0 sm:pl-1",
              isCompactGuest && "order-first shrink-0"
            )}
          >
            {renderPlusButton()}
            {renderSmallScreenThinkGroup()}
          </div>
          <div
            ref={rightActionsRef}
            className="col-start-2 row-start-2 flex max-sm:max-w-full shrink-0 items-center justify-self-end gap-2 pr-0.5 sm:order-3 sm:pr-1"
          >
            {renderRightActions()}
          </div>
        </div>
      </div>

      {/* Responsive Disclaimer */}
      {showDisclaimer && (
        <div className="text-center pt-2 pb-0.5 px-3 select-none">
          <p className="text-sm text-muted-foreground font-normal tracking-tight leading-tight">
            CloseAI can make mistakes. Please double-check responses.
          </p>
        </div>
      )}

      <FilePreviewModal
        open={!!previewFile}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null);
        }}
        file={previewFile}
      />
    </div>
  );
}

export default ChatInput;
