"use client";

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import toast from "@/lib/toast";
import { getDictationEnabled, PREFERENCE_EVENT } from "@/lib/user-preferences";
import { cn } from "@/lib/utils";

export function getTextareaScrollMaskClass(state: {
  isOverflowing: boolean;
  canScrollUp: boolean;
  canScrollDown: boolean;
}) {
  return cn(
    state.isOverflowing && "scroll-fade-y",
    state.canScrollUp && "scroll-fade-top",
    state.canScrollDown && "scroll-fade-bottom"
  );
}

export function useTextareaScrollMask<T extends HTMLElement = HTMLTextAreaElement>(
  externalRef?: React.RefObject<T>,
  deps: React.DependencyList = []
) {
  const internalRef = useRef<T>(null);
  const ref = externalRef ?? internalRef;
  const [scrollState, setScrollState] = useState({
    isOverflowing: false,
    canScrollUp: false,
    canScrollDown: false,
  });

  const updateScrollMask = useCallback(() => {
    const el = ref.current;
    const overflow = el ? el.scrollHeight - el.clientHeight : 0;
    const scrollTop = el?.scrollTop ?? 0;
    const isOverflowing = overflow > 1;
    const canScrollUp = isOverflowing && scrollTop > 1;
    const canScrollDown = isOverflowing && overflow - scrollTop > 1;
    setScrollState((prev) =>
      prev.isOverflowing === isOverflowing &&
      prev.canScrollUp === canScrollUp &&
      prev.canScrollDown === canScrollDown
        ? prev
        : { isOverflowing, canScrollUp, canScrollDown }
    );
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    updateScrollMask();
    const rafId = requestAnimationFrame(updateScrollMask);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateScrollMask)
        : null;
    observer?.observe(el);
    window.addEventListener("resize", updateScrollMask);
    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", updateScrollMask);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, updateScrollMask, ...deps]);

  return {
    ref,
    ...scrollState,
    scrollMaskClass: getTextareaScrollMaskClass(scrollState),
    updateScrollMask,
  };
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, onScroll, onChange, value, defaultValue, ...props }, ref) => {
    const innerRef = useRef<HTMLTextAreaElement>(null);
    const { scrollMaskClass, updateScrollMask } = useTextareaScrollMask(
      innerRef,
      [value, defaultValue]
    );

    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        (innerRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        }
      },
      [ref]
    );

    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
          scrollMaskClass,
          className
        )}
        ref={setRefs}
        value={value}
        defaultValue={defaultValue}
        onScroll={(e) => {
          updateScrollMask();
          onScroll?.(e);
        }}
        onChange={(e) => {
          updateScrollMask();
          onChange?.(e);
        }}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

interface ActiveDictationSession {
  id: number;
  stop: () => void;
}

// Keep only one Web Speech API recognition session active across the app.
let activeSession: ActiveDictationSession | null = null;
let nextSessionId = 1;

export interface UseDictationOptions {
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  lang?: string;
}

export interface UseDictationReturn {
  isListening: boolean;
  dictationEnabled: boolean;
  toggleDictation: () => Promise<void>;
  stopDictation: () => void;
}

export function useDictation({
  value,
  onChange,
  disabled = false,
  lang,
}: UseDictationOptions): UseDictationReturn {
  const [isListening, setIsListening] = useState(false);
  const [dictationEnabled, setDictationEnabled] = useState(true);

  const recognitionRef = useRef<any>(null);
  const sessionIdRef = useRef<number | null>(null);
  const generationRef = useRef(0);
  const isMountedRef = useRef(true);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  valueRef.current = value;
  onChangeRef.current = onChange;

  const stopSession = useCallback((abort: boolean) => {
    generationRef.current += 1;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;

    if (sessionIdRef.current !== null) {
      if (activeSession?.id === sessionIdRef.current) {
        activeSession = null;
      }
      sessionIdRef.current = null;
    }

    if (recognition) {
      try {
        if (abort && typeof recognition.abort === "function") {
          recognition.abort();
        } else {
          recognition.stop();
        }
      } catch {
        // Ignore errors when stopping an already ended recognition instance.
      }
    }

    if (isMountedRef.current) {
      setIsListening(false);
    }
  }, []);

  const stopDictation = useCallback(() => {
    stopSession(false);
  }, [stopSession]);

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
    if ((!dictationEnabled || disabled) && isListening) {
      stopSession(true);
    }
  }, [dictationEnabled, disabled, isListening, stopSession]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopSession(true);
    };
  }, [stopSession]);

  const toggleDictation = useCallback(async () => {
    if (isListening) {
      stopSession(false);
      return;
    }

    if (!dictationEnabled || disabled) {
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      toast.error(
        "Speech recognition is not supported in this browser. Please use Chrome or Edge."
      );
      return;
    }

    if (activeSession && activeSession.id !== sessionIdRef.current) {
      activeSession.stop();
    }

    const sessionGen = ++generationRef.current;

    try {
      // First prompt for microphone permission if needed.
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch (err: any) {
      if (!isMountedRef.current || generationRef.current !== sessionGen) return;
      console.error("Microphone access error:", err);
      toast.error(
        "Microphone access denied. Please allow microphone permission in your browser."
      );
      return;
    }

    if (!isMountedRef.current || generationRef.current !== sessionGen) {
      return;
    }

    if (activeSession && activeSession.id !== sessionIdRef.current) {
      activeSession.stop();
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang || navigator.language || "en-US";

      const baseText = valueRef.current.trim();
      const sessionId = nextSessionId++;

      recognition.onresult = (event: any) => {
        if (!isMountedRef.current || generationRef.current !== sessionGen)
          return;
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const cleanTranscript = transcript.trimStart();
        const updated = baseText
          ? cleanTranscript
            ? `${baseText} ${cleanTranscript}`
            : baseText
          : transcript;
        onChangeRef.current(updated);
      };

      recognition.onerror = (event: any) => {
        if (generationRef.current !== sessionGen) return;
        if (event.error === "aborted") {
          if (activeSession?.id === sessionId) activeSession = null;
          if (sessionIdRef.current === sessionId) sessionIdRef.current = null;
          if (recognitionRef.current === recognition)
            recognitionRef.current = null;
          if (isMountedRef.current) setIsListening(false);
          return;
        }
        console.error("Speech recognition error:", event.error);
        if (event.error !== "no-speech") {
          if (activeSession?.id === sessionId) activeSession = null;
          if (sessionIdRef.current === sessionId) sessionIdRef.current = null;
          if (recognitionRef.current === recognition)
            recognitionRef.current = null;
          if (isMountedRef.current) setIsListening(false);
          if (event.error === "not-allowed") {
            toast.error("Microphone permission denied.");
          }
        }
      };

      recognition.onend = () => {
        if (generationRef.current !== sessionGen) return;
        if (activeSession?.id === sessionId) activeSession = null;
        if (sessionIdRef.current === sessionId) sessionIdRef.current = null;
        if (recognitionRef.current === recognition)
          recognitionRef.current = null;
        if (isMountedRef.current) setIsListening(false);
      };

      recognitionRef.current = recognition;
      sessionIdRef.current = sessionId;
      activeSession = {
        id: sessionId,
        stop: () => stopSession(true),
      };

      recognition.start();
      setIsListening(true);
      const pathname = window.location.pathname;
      const isChatPage =
        pathname === "/c" ||
        pathname.startsWith("/c/") ||
        pathname === "/gc" ||
        pathname.startsWith("/gc/") ||
        pathname.startsWith("/sc/");
      if (isChatPage) {
        toast.success("Listening");
      }
    } catch (err: any) {
      if (generationRef.current !== sessionGen) return;
      console.error("Failed to start speech recognition:", err);
      toast.error("Could not start speech recognition.");
      stopSession(true);
    }
  }, [dictationEnabled, disabled, isListening, lang, stopSession]);

  return {
    isListening,
    dictationEnabled,
    toggleDictation,
    stopDictation,
  };
}

export type DictationButtonSize = "xs" | "sm" | "md" | "lg";
export type DictationButtonTone = "default" | "guest" | "bubble" | "surface";

const SIZE_CLASSES: Record<
  DictationButtonSize,
  { button: string; icon: string }
> = {
  xs: { button: "w-6 h-6", icon: "w-3.5 h-3.5" },
  sm: { button: "w-8 h-8", icon: "w-4 h-4" },
  md: { button: "w-9 h-9", icon: "w-[18px] h-[18px]" },
  lg: { button: "w-10 h-10", icon: "w-5 h-5" },
};

export interface DictationButtonProps {
  isListening: boolean;
  onToggle: () => void;
  disabled?: boolean;
  size?: DictationButtonSize;
  tone?: DictationButtonTone;
  /** Match surrounding menu item hover background in dark mode */
  menuHover?: boolean;
  /** Only show tooltip where explicitly requested (e.g. chat composer pill) */
  showTooltip?: boolean;
  tooltipSide?: "top" | "bottom" | "left" | "right";
  tooltipSideOffset?: number;
  tooltipIsGuest?: boolean;
  /** Keep focus on the associated text input/textarea when clicking */
  preserveFocus?: boolean;
  className?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
}

export function DictationButton({
  isListening,
  onToggle,
  disabled = false,
  size = "lg",
  tone = "default",
  menuHover = false,
  showTooltip = false,
  tooltipSide = "top",
  tooltipSideOffset = 5,
  tooltipIsGuest,
  preserveFocus = false,
  className,
  onKeyDown,
}: DictationButtonProps) {
  const { button: buttonSize, icon: iconSize } = SIZE_CLASSES[size];

  const focusOffsetClass =
    tone === "guest"
      ? "focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#303030]"
      : tone === "bubble"
      ? "focus-visible:ring-bubble-foreground focus-visible:ring-offset-bubble"
      : tone === "surface"
      ? "focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-secondary"
      : "focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]";

  const idleToneClass =
    tone === "guest"
      ? "text-muted-foreground hover:bg-secondary dark:hover:bg-[#404040] hover:text-foreground"
      : tone === "bubble"
      ? "text-bubble-foreground/70 hover:bg-bubble-foreground/10 hover:text-bubble-foreground"
      : tone === "surface"
      ? "text-muted-foreground hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground"
      : menuHover
      ? "text-muted-foreground hover:bg-secondary dark:hover:bg-[#202020] hover:text-foreground"
      : "text-muted-foreground hover:bg-secondary hover:text-foreground";

  const listeningToneClass =
    tone === "bubble"
      ? "bg-red-500/20 text-red-500 hover:bg-red-500/30 ring-red-500/30"
      : "bg-red-500/15 text-red-500 hover:bg-red-500/25 ring-red-500/30";

  const button = (
    <button
      type="button"
      data-dictation-button="true"
      disabled={disabled}
      onMouseDown={(e) => {
        if (preserveFocus) {
          e.preventDefault();
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!preserveFocus) {
          (e.currentTarget as HTMLElement)?.blur();
        }
        onToggle();
      }}
      onKeyDown={onKeyDown}
      className={cn(
        buttonSize,
        "rounded-full flex items-center justify-center transition-all shrink-0",
        "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        focusOffsetClass,
        disabled
          ? "text-muted-foreground opacity-50 cursor-not-allowed"
          : isListening
          ? cn(listeningToneClass, "cursor-pointer")
          : cn(idleToneClass, "cursor-pointer"),
        className
      )}
      aria-label={isListening ? "Stop dictation" : "Start dictation"}
      aria-pressed={isListening}
    >
      {isListening ? (
        <MicOff className={cn(iconSize, "text-red-500")} />
      ) : (
        <Mic className={iconSize} />
      )}
    </button>
  );

  if (!showTooltip) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        side={tooltipSide}
        sideOffset={tooltipSideOffset}
        isGuest={tooltipIsGuest}
        className="text-base"
      >
        {isListening ? "Stop dictation" : "Start dictation"}
      </TooltipContent>
    </Tooltip>
  );
}

export { Textarea };
