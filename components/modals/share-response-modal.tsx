"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LinkedinLogoIcon,
  XLogoIcon,
  LinkIcon,
  CheckIcon,
  XIcon,
  DotsThreeIcon,
} from "@phosphor-icons/react";
import { Copy, Globe, X } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import Prism from "prismjs";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-python";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-css";
import "prismjs/components/prism-java";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useModalTheme } from "@/hooks/use-modal-theme";
import toast from "@/lib/toast";
import { preprocessContent } from "@/lib/preprocess-markdown";

export interface ShareResponseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  responseText: string;
  modelName?: string;
  isGuest?: boolean;
  chatId?: string;
  allMessages?: any[];
}

const LANG_ALIAS: Record<string, string> = {
  "c++": "cpp",
  cpp: "cpp",
  c: "c",
  py: "python",
  python: "python",
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  jsx: "jsx",
  tsx: "tsx",
  sh: "bash",
  shell: "bash",
  bash: "bash",
  zsh: "bash",
  json: "json",
  sql: "sql",
  css: "css",
  html: "markup",
  xml: "markup",
  svg: "markup",
  markup: "markup",
  java: "java",
  cs: "csharp",
  csharp: "csharp",
  "c#": "csharp",
  go: "go",
  golang: "go",
  rust: "rust",
  rs: "rust",
};

function highlightCode(code: string, lang: string): string {
  const cleanLang = (lang || "").toLowerCase().trim();
  const normalized = LANG_ALIAS[cleanLang] || cleanLang;
  const grammar =
    Prism.languages[normalized] ||
    Prism.languages.clike ||
    Prism.languages.javascript;
  if (!grammar) {
    return code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  try {
    return Prism.highlight(code, grammar, normalized);
  } catch (e) {
    return code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}

/** Strips common leading whitespace from all non-empty lines while preserving relative indentation */
function dedentCode(code: string): string {
  if (!code) return "";
  const normalized = code.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  let minIndent = Infinity;
  for (const line of lines) {
    if (!line.trim()) continue;
    const match = line.match(/^[ \t]*/);
    const indent = match ? match[0].length : 0;
    if (indent < minIndent) minIndent = indent;
  }
  if (minIndent === 0 || minIndent === Infinity) return normalized;
  return lines
    .map((line) =>
      line.length >= minIndent
        ? line.slice(minIndent)
        : line.trim()
        ? line
        : ""
    )
    .join("\n");
}

function CodeBlock({
  language,
  code,
  isGuest = false,
}: {
  language: string;
  code: string;
  isGuest?: boolean;
}) {
  const cleanCode = useMemo(() => dedentCode(code), [code]);
  let displayLang = language ? language.toLowerCase().trim() : "";

  if (!displayLang) {
    const firstLine = cleanCode.trim().split("\n")[0].trim();

    if (
      /^(sudo|brew|apt|dnf|pacman|yum|npm|npx|pnpm|yarn|git|docker|curl|wget|cd|mkdir|chmod|chown|systemctl|export|source|sh|bash)\b/.test(
        firstLine
      )
    ) {
      displayLang = "bash";
    } else {
      displayLang = "code";
    }
  }

  const highlightedHtml = useMemo(() => {
    return highlightCode(cleanCode, displayLang);
  }, [cleanCode, displayLang]);

  return (
    <div
      className="relative my-4 rounded-[25px] sm:rounded-3xl bg-bubble text-bubble-foreground text-left isolate overflow-visible"
    >
      <div
        className="
          flex items-center justify-between
          px-4 h-10
          bg-transparent
          text-xs font-sans
          text-muted-foreground
          select-none
          rounded-t-2xl sm:rounded-t-3xl
        "
      >
        <span className="font-mono text-base lowercase font-medium tracking-wide text-foreground">
          {displayLang}
        </span>

        {/* Copy button as it is visually, but not in active action */}
        <div
          className="
            flex items-center gap-2
            px-2 py-2
            rounded-full
            text-base
            select-none
            pointer-events-none
          "
        >
          <Copy className="w-5 h-5 text-muted-foreground" />
          <span className="font-medium text-foreground">Copy</span>
        </div>
      </div>

      {/* Code content */}
      <div className="rounded-b-2xl sm:rounded-b-3xl overflow-hidden bg-transparent">
        <div
          className="
           p-3.5 sm:p-4
            overflow-x-auto
            code-scroll
            text-base sm:text-base
            font-mono
            leading-relaxed
            select-text
          "
        >
          <pre className="!m-0 !p-0 bg-transparent border-0 font-mono whitespace-pre w-max min-w-full">
            <code
              className={`!bg-transparent !p-0 font-mono whitespace-pre block language-${displayLang}`}
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          </pre>
        </div>
      </div>
    </div>
  );
}

export function ShareResponseModal({
  open,
  onOpenChange,
  responseText,
  modelName,
  isGuest: isGuestProp,
  chatId,
  allMessages,
}: ShareResponseModalProps) {
  const { isGuest } = useModalTheme(isGuestProp, open);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isCopyingLink, setIsCopyingLink] = useState(false);
  const [isMobileScreen, setIsMobileScreen] = useState(false);
  const [assignedId, setAssignedId] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [brandingRightOffset, setBrandingRightOffset] = useState<number | null>(null);
  const savePromiseRef = useRef<Promise<any> | null>(null);
  const savedIdRef = useRef<string | null>(null);

  // Measure preview card content edge to align CloseAI line-to-line with the rightmost content boundary
  useEffect(() => {
    if (!open) return;

    const updateRightOffset = () => {
      if (cardRef.current && contentRef.current) {
        const cardRect = cardRef.current.getBoundingClientRect();
        const contentRect = contentRef.current.getBoundingClientRect();
        const offset = Math.round(cardRect.right - contentRect.right);
        if (offset > 0) {
          setBrandingRightOffset(offset);
        }
      }
    };

    updateRightOffset();
    const rafId = requestAnimationFrame(updateRightOffset);
    const timerId = setTimeout(updateRightOffset, 60);
    const timerId2 = setTimeout(updateRightOffset, 200);

    const observer = new ResizeObserver(() => {
      updateRightOffset();
    });

    if (cardRef.current) observer.observe(cardRef.current);
    if (contentRef.current) observer.observe(contentRef.current);

    window.addEventListener("resize", updateRightOffset);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      clearTimeout(timerId2);
      observer.disconnect();
      window.removeEventListener("resize", updateRightOffset);
    };
  }, [open, responseText]);

  // Mirrors BottomSheet's desktop/mobile breakpoint
  useEffect(() => {
    const checkMobile = () => setIsMobileScreen(window.innerWidth < 1280);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const rawIdFromPath = typeof window !== "undefined" ? window.location.pathname.split("/").pop() : "";
  const candidateId = chatId || (rawIdFromPath && rawIdFromPath !== "c" && rawIdFromPath !== "gc" && !rawIdFromPath.startsWith("guest") ? rawIdFromPath : "");
  const effectiveChatId = candidateId?.replace(/^[mr]_/, "") || "";
  const activeId = effectiveChatId || assignedId || "";

  useEffect(() => {
    if (open && !effectiveChatId && !assignedId) {
      setAssignedId(crypto.randomUUID());
    }
  }, [open, effectiveChatId, assignedId]);

  useEffect(() => {
    if (!open) {
      savedIdRef.current = null;
      return;
    }
    if (!activeId) return;

    if (isGuest && savedIdRef.current !== activeId) {
      savedIdRef.current = activeId;
      const msgsToSend = (allMessages && allMessages.length > 0)
        ? allMessages
        : [{
            id: crypto.randomUUID(),
            role: "assistant",
            content: responseText,
          }];

      const title = msgsToSend.find((m: any) => m.role === "user")?.content?.slice(0, 100) || "Shared Response";

      savePromiseRef.current = fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: activeId,
          title,
          messages: msgsToSend,
        }),
      })
      .then((res) => res.json())
      .catch((err) => {
        console.error("Error saving share snippet:", err);
      });
    }
  }, [open, activeId, isGuest, allMessages, responseText]);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || "");
  const shareUrl = activeId ? `${baseUrl}/sc/r_${activeId}` : "";
  const shareText =
    responseText.length > 200 ? responseText.slice(0, 200) + "…" : responseText;

  const handleCopyLink = async () => {
    if (isCopyingLink || linkCopied) return;
    if (!activeId || !shareUrl) {
      toast.error("Please start or save a conversation to share");
      return;
    }
    setIsCopyingLink(true);
    try {
      if (savePromiseRef.current) {
        await savePromiseRef.current;
      }
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      toast.success("Link copied!");
      setTimeout(() => setLinkCopied(false), 2000);
    } finally {
      setIsCopyingLink(false);
    }
  };

  const handleShareX = async () => {
    if (!activeId || !shareUrl) {
      toast.error("Please start or save a conversation to share");
      return;
    }
    if (savePromiseRef.current) {
      await savePromiseRef.current;
    }
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleShareLinkedIn = async () => {
    if (!activeId || !shareUrl) {
      toast.error("Please start or save a conversation to share");
      return;
    }
    if (savePromiseRef.current) {
      await savePromiseRef.current;
    }
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      shareUrl
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleShareMore = async () => {
    if (!activeId || !shareUrl) {
      toast.error("Please start or save a conversation to share");
      return;
    }
    if (savePromiseRef.current) {
      await savePromiseRef.current;
    }
    if (navigator.share) {
      navigator
        .share({
          title: "Shared response — CloseAI",
          text: shareText,
          url: shareUrl,
        })
        .catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={["auto"]}
      className={cn(
        "max-w-[600px] bg-white border border-border/80 dark:border-none",
        isGuest ? "dark:bg-[#303030]" : "dark:bg-[#101010]"
      )}
    >
      <div data-guest={isGuest ? "true" : undefined} className="flex flex-col space-y-5 pt-1 pb-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Share response
          </h2>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={cn(
              "hidden min-[1280px]:flex w-10 h-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors cursor-pointer shrink-0",
              isGuest
                ? "hover:bg-[#404040] dark:focus-visible:ring-offset-[#303030] rounded-full"
                : "hover:bg-secondary dark:focus-visible:ring-offset-card rounded-xl"
            )}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview Card — renders the assistant response in full share preview */}
        <div ref={cardRef} className="relative w-full rounded-[25px] sm:rounded-3xl overflow-hidden bg-background border border-border/80 dark:border-none">
          {/* Max Response Viewport — content shows without scrollbar, non-scrollable preview */}
          <div
            className={cn(
              "relative z-0 max-h-[200px] sm:max-h-[400px] min-h-[150px] sm:min-h-[300px] overflow-hidden px-5 py-4 sm:px-7 sm:py-6 pb-16 sm:pb-28 text-foreground select-text"
            )}
          >
            <div
              ref={contentRef}
              className="chat-markdown text-foreground select-text text-base sm:text-[15.5px] leading-7 break-words w-full"
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[
                  [rehypeKatex, { strict: false, throwOnError: false }],
                ]}
                components={{
                  table({ children }: any) {
                    return (
                      <div className="my-4 w-full overflow-x-auto rounded-xl border border-bubble bg-background [&_tr:hover_td]:!bg-transparent">
                        <table className="w-full text-left border-collapse text-sm !m-0">
                          {children}
                        </table>
                      </div>
                    );
                  },
                  thead({ children }: any) {
                    return (
                      <thead
                        className="border-b border-bubble bg-bubble text-bubble-foreground font-semibold text-xs tracking-wider uppercase"
                      >
                        {children}
                      </thead>
                    );
                  },
                  th({ children }: any) {
                    return (
                      <th className="px-4 h-10.5 font-semibold text-bubble-foreground text-xs uppercase tracking-wider border-b border-bubble">
                        {children}
                      </th>
                    );
                  },
                  td({ children }: any) {
                    return (
                      <td className="px-4 h-10.5 border-t border-bubble text-bubble-foreground/90 text-sm align-top leading-relaxed">
                        {children}
                      </td>
                    );
                  },
                  tr({ children }: any) {
                    return <tr className="hover:bg-transparent">{children}</tr>;
                  },
                  p({ children }: any) {
                    return (
                      <p className="mb-3.5 last:mb-0 leading-7 text-foreground/95">
                        {children}
                      </p>
                    );
                  },
                  h1({ children }: any) {
                    return (
                      <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground mt-7 mb-3 first:mt-0">
                        {children}
                      </h1>
                    );
                  },
                  h2({ children }: any) {
                    return (
                      <h2 className="text-xl sm:text-[22px] font-semibold tracking-tight text-foreground mt-6 mb-2.5 first:mt-0">
                        {children}
                      </h2>
                    );
                  },
                  h3({ children }: any) {
                    return (
                      <h3 className="text-lg sm:text-[19px] font-semibold tracking-tight text-foreground mt-5 mb-2 first:mt-0">
                        {children}
                      </h3>
                    );
                  },
                  h4({ children }: any) {
                    return (
                      <h4 className="text-base font-semibold text-foreground mt-4 mb-1.5 first:mt-0">
                        {children}
                      </h4>
                    );
                  },
                  ul({ children }: any) {
                    return (
                      <ul className="my-3 pl-6 list-disc space-y-1.5 text-foreground/95 leading-7">
                        {children}
                      </ul>
                    );
                  },
                  ol({ children }: any) {
                    return (
                      <ol className="my-3 pl-6 list-decimal space-y-1.5 text-foreground/95 leading-7">
                        {children}
                      </ol>
                    );
                  },
                  li({ children }: any) {
                    return <li className="leading-7 pl-0.5">{children}</li>;
                  },
                  blockquote({ children }: any) {
                    return (
                      <blockquote className="my-4 border-l-2 border-border/80 pl-4 italic text-muted-foreground leading-7">
                        {children}
                      </blockquote>
                    );
                  },
                  hr() {
                    return <hr className="my-6 border-border/80" />;
                  },
                  strong({ children }: any) {
                    return (
                      <strong className="font-semibold text-foreground">
                        {children}
                      </strong>
                    );
                  },
                  pre({ children }: any) {
                    if (React.isValidElement(children)) {
                      const childProps: any = children.props || {};
                      const match = /language-(\w+)/.exec(
                        childProps.className || ""
                      );
                      const lang = match ? match[1] : "";
                      const rawCode = Array.isArray(childProps.children)
                        ? childProps.children.join("")
                        : String(childProps.children || "");
                      return (
                        <CodeBlock
                          language={lang}
                          code={rawCode.replace(/\n$/, "")}
                          isGuest={isGuest}
                        />
                      );
                    }
                    return (
                      <div
                        className={cn(
                          "my-3 sm:my-4 rounded-xl overflow-hidden border border-border/80 dark:border-none p-3 code-scroll",
                          isGuest
                            ? "bg-white dark:bg-[#303030]"
                            : "bg-white dark:bg-[#101010]"
                        )}
                      >
                        <pre className="text-base font-mono text-foreground whitespace-pre w-max min-w-full">
                          {children}
                        </pre>
                      </div>
                    );
                  },
                  code({ className, children, ...props }: any) {
                    return (
                      <code
                        className={cn(
                          "px-1.5 py-0.5 rounded-xl font-mono text-base font-normal select-text text-foreground",
                          isGuest
                            ? "bg-white dark:bg-[#303030]"
                            : "bg-white dark:bg-[#101010]"
                        )}
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {preprocessContent(responseText)}
              </ReactMarkdown>
            </div>
          </div>

          {/* Bottom Fade Overlay into CloseAI Branding — 25% full fade across entire card width */}
          <div className="absolute bottom-0 left-0 right-0 h-[25%] min-h-[95px] sm:min-h-[105px] z-10 pointer-events-none bg-gradient-to-t from-background via-background/90 to-transparent" />

          {/* CloseAI Branding Watermark (bottom right) */}
          <div
            className="absolute right-5 sm:right-6 bottom-4 sm:bottom-5 z-20 pointer-events-none transition-[right] duration-75"
            style={brandingRightOffset !== null ? { right: `${brandingRightOffset}px` } : undefined}
          >
            <span className="text-2xl font-bold text-foreground tracking-tight select-none">
              CloseAI
            </span>
          </div>
        </div>

        <div
          className={cn(
            "w-full flex items-start gap-2.5 p-3 rounded-2xl bg-secondary text-left text-xs text-muted-foreground",
            isGuest ? "dark:bg-[#404040]" : "dark:bg-[#202020]"
          )}
        >
          <Globe className="w-5 h-5 shrink-0" />
          <span className="leading-normal">Anyone with this link can access this response.</span>
        </div>

        {/* Share Buttons Row */}
        <div className="flex items-center justify-center gap-2 min-[400px]:gap-5 sm:gap-10">
          {/* Copy */}
          <button
            type="button"
            onClick={handleCopyLink}
            disabled={linkCopied || isCopyingLink}
            className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none disabled:opacity-60 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:hover:opacity-60"
            aria-label={linkCopied ? "Link copied" : "Copy link"}
            title={linkCopied ? "Link copied" : "Copy link"}
          >
            <div
              className={cn(
                "w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center",
                !(linkCopied || isCopyingLink) && "hover:opacity-90 active:opacity-60",
                "group-focus-visible:ring-2 group-focus-visible:ring-black dark:group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-white",
                isGuest
                  ? "dark:group-focus-visible:ring-offset-[#303030]"
                  : "dark:group-focus-visible:ring-offset-card"
              )}
            >
              {linkCopied ? (
                <CheckIcon className="w-6 h-6" />
              ) : (
                <LinkIcon className="w-6 h-6" />
              )}
            </div>
            <span className="text-base font-normal text-foreground select-none">
              {linkCopied ? "Copied" : "Copy"}
            </span>
          </button>

          {/* X (Twitter) */}
          <button
            type="button"
            onClick={handleShareX}
            className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
            aria-label="Share on X"
            title="Share on X"
          >
            <div
              className={cn(
                "w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-90 active:opacity-60",
                "group-focus-visible:ring-2 group-focus-visible:ring-black dark:group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-white",
                isGuest
                  ? "dark:group-focus-visible:ring-offset-[#303030]"
                  : "dark:group-focus-visible:ring-offset-card"
              )}
            >
              <XLogoIcon className="w-6 h-6" />
            </div>
            <span className="text-base font-normal text-foreground select-none">
              X
            </span>
          </button>

          {/* LinkedIn */}
          <button
            type="button"
            onClick={handleShareLinkedIn}
            className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
            aria-label="Share on LinkedIn"
            title="Share on LinkedIn"
          >
            <div
              className={cn(
                "w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-90 active:opacity-60",
                "group-focus-visible:ring-2 group-focus-visible:ring-black dark:group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-white",
                isGuest
                  ? "dark:group-focus-visible:ring-offset-[#303030]"
                  : "dark:group-focus-visible:ring-offset-card"
              )}
            >
              <LinkedinLogoIcon className="w-6 h-6" />
            </div>
            <span className="text-base font-normal text-foreground select-none">
              LinkedIn
            </span>
          </button>

          {/* More (system share) */}
          <button
            type="button"
            onClick={handleShareMore}
            className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
            aria-label="Share more"
            title="Share more"
          >
            <div
              className={cn(
                "w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-90 active:opacity-60",
                "group-focus-visible:ring-2 group-focus-visible:ring-black dark:group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-white",
                isGuest
                  ? "dark:group-focus-visible:ring-offset-[#303030]"
                  : "dark:group-focus-visible:ring-offset-card"
              )}
            >
              <DotsThreeIcon className="w-6 h-6" />
            </div>
            <span className="text-base font-normal text-foreground select-none">
              More
            </span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
