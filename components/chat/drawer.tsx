"use client";

import { LoadingButtonLabel } from "@/components/ui/button";
import React, {
  useState,
  useEffect,
  useLayoutEffect,
  createContext,
  useContext,
  forwardRef,
  cloneElement,
  isValidElement,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useIsPresent, useReducedMotion, type MotionValue } from "framer-motion";
import {
  X,
  FileText,
  Download,
  ExternalLink,
  Loader,
  Image as ImageIcon,
  Check,
  Camera,
} from "lucide-react";
import { Input, useInputScrollMask } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";
import toast from "@/lib/toast";
import {
  isImageFile,
  isPdfFile,
  isTextOrCodeFile,
  getFileIconInfo,
  getFileUrl,
  getFileExtension,
} from "@/lib/file-utils";
import { cn } from "@/lib/utils";
import { SWIPE_SETTLE, useMobilePanelLayout, useSwipeDismiss } from "@/lib/touch";
import {
  AvatarShapeId,
  AVATAR_SHAPES,
  AvatarShapeDefs,
  getAvatarClipStyle,
} from "@/lib/avatar-shapes";

// ============================================================================
// Types
// ============================================================================

export type DrawerPlacement = "top" | "bottom" | "left" | "right";
export type DrawerBackdropVariant = "opaque" | "blur" | "transparent";

export type FileItem = {
  id?: string;
  name?: string;
  filename?: string;
  url?: string;
  publicUrl?: string;
  size?: number;
  type?: string;
  createdAt?: string | Date;
  created_at?: string | Date;
  content?: string;
  [key: string]: any;
};

export interface FilesDrawerProps {
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  placement?: DrawerPlacement;
  backdrop?: DrawerBackdropVariant;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  files?: FileItem[];
  title?: string;
  description?: string;
  trigger?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  onFileSelect?: (file: FileItem) => void;
}

// ============================================================================
// HeroUI-Style Drawer Compound Component API
// ============================================================================

interface DrawerContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setOpen: (open: boolean) => void;
  placement: DrawerPlacement;
  setPlacement: (p: DrawerPlacement) => void;
  backdrop: DrawerBackdropVariant;
  setBackdrop: (b: DrawerBackdropVariant) => void;
  isDismissable: boolean;
  isKeyboardDismissDisabled: boolean;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);
const DrawerBackdropOpacity = createContext<MotionValue<number> | null>(null);

export function useOverlayState(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((prev) => !prev),
    setOpen: (open: boolean) => setIsOpen(open),
  };
}

export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) {
    throw new Error("HeroUI Drawer components must be used within a <Drawer>");
  }
  return ctx;
}

export interface DrawerProps {
  children: React.ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  placement?: DrawerPlacement;
  backdrop?: DrawerBackdropVariant;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  className?: string;
}

function DrawerRoot({
  children,
  isOpen: controlledIsOpen,
  defaultOpen = false,
  onOpenChange,
  placement: defaultPlacement = "right",
  backdrop: defaultBackdrop = "blur",
  isDismissable = true,
  isKeyboardDismissDisabled = false,
}: DrawerProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(defaultOpen);
  const [placement, setPlacement] = useState<DrawerPlacement>(defaultPlacement);
  const [backdrop, setBackdrop] = useState<DrawerBackdropVariant>(defaultBackdrop);

  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  useEffect(() => {
    if (defaultPlacement) setPlacement(defaultPlacement);
  }, [defaultPlacement]);

  useEffect(() => {
    if (defaultBackdrop) setBackdrop(defaultBackdrop);
  }, [defaultBackdrop]);

  const handleSetOpen = (open: boolean) => {
    if (!isControlled) {
      setInternalIsOpen(open);
    }
    onOpenChange?.(open);
  };

  const open = () => handleSetOpen(true);
  const close = () => handleSetOpen(false);
  const toggle = () => handleSetOpen(!isOpen);

  // Close on ESC key unless disabled
  useEffect(() => {
    if (!isOpen || isKeyboardDismissDisabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isKeyboardDismissDisabled]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  const contextValue: DrawerContextValue = {
    isOpen,
    open,
    close,
    toggle,
    setOpen: handleSetOpen,
    placement,
    setPlacement,
    backdrop,
    setBackdrop,
    isDismissable,
    isKeyboardDismissDisabled,
  };

  return (
    <DrawerContext.Provider value={contextValue}>
      {children}
    </DrawerContext.Provider>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Backdrop
// ----------------------------------------------------------------------------
export interface DrawerBackdropProps {
  children?: React.ReactNode;
  variant?: DrawerBackdropVariant;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  className?: string;
}

function DrawerBackdrop({
  children,
  variant,
  isDismissable,
  className,
}: DrawerBackdropProps) {
  const { isOpen, close, isDismissable: ctxDismissable, backdrop: ctxBackdrop } = useDrawer();
  const [mounted, setMounted] = useState(false);
  const opacity = useMotionValue(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeVariant = variant || ctxBackdrop;
  const dismissable = isDismissable !== undefined ? isDismissable : ctxDismissable;

  if (!mounted) return null;

  return createPortal(
    <DrawerBackdropOpacity.Provider value={opacity}>
      <AnimatePresence>
        {isOpen && (
          <div className="drawer__wrapper fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop overlay */}
            <motion.div
              style={{ opacity }}
              onClick={() => {
                if (dismissable) close();
              }}
              className={cn(
                "drawer__backdrop fixed inset-0 pointer-events-auto",
                activeVariant === "transparent"
                  ? "bg-transparent pointer-events-none [&>*]:pointer-events-auto"
                  : "bg-transparent sm:bg-sidebar/50",
                className
              )}
              aria-hidden="true"
            />

            {/* Render Drawer.Content inside wrapper */}
            {children}
          </div>
        )}
      </AnimatePresence>
    </DrawerBackdropOpacity.Provider>,
    document.body
  );
}

// ----------------------------------------------------------------------------
// Drawer.Content
// ----------------------------------------------------------------------------
export interface DrawerContentProps {
  children: React.ReactNode;
  placement?: DrawerPlacement;
  className?: string;
}

function DrawerContent({
  children,
  placement: propPlacement,
  className,
}: DrawerContentProps) {
  const { placement: ctxPlacement, close, isDismissable } = useDrawer();
  const currentPlacement = propPlacement || ctxPlacement;
  const horizontal = currentPlacement === "right" || currentPlacement === "left";
  const panelRef = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const reduceMotion = useReducedMotion();
  const opacity = useContext(DrawerBackdropOpacity);
  const direction = currentPlacement === "top" ? "up" : currentPlacement === "bottom" ? "down" : currentPlacement;
  const { offset, backdropOpacity, bind } = useSwipeDismiss({
    direction,
    enabled: present && isDismissable,
    panelRef,
    onRelease: ({ shouldDismiss }) => {
      if (shouldDismiss) close();
    },
  });
  useMotionValueEvent(backdropOpacity, "change", (value) => opacity?.set(value));
  useLayoutEffect(() => {
    opacity?.set(backdropOpacity.get());
  }, [opacity, backdropOpacity]);

  const placementConfigs: Record<
    DrawerPlacement,
    {
      initial: any;
      animate: any;
      exit: any;
    }
  > = {
    right: {
      initial: { x: "100%" },
      animate: { x: "0%" },
      exit: { x: "100%" },
    },
    left: {
      initial: { x: "-100%" },
      animate: { x: "0%" },
      exit: { x: "-100%" },
    },
    top: {
      initial: { y: "-100%" },
      animate: { y: "0%" },
      exit: { y: "-100%" },
    },
    bottom: {
      initial: { y: "100%" },
      animate: { y: "0%" },
      exit: { y: "100%" },
    },
  };

  const config = placementConfigs[currentPlacement] || placementConfigs.right;

  return (
    <motion.div
      ref={panelRef}
      {...bind}
      onPointerDown={(event) => {
        if (horizontal || (event.target instanceof Element && event.target.closest(".drawer__handle"))) {
          bind.onPointerDown(event);
        }
      }}
      style={horizontal ? { x: offset, touchAction: "pan-y pinch-zoom" } : { y: offset }}
      initial={config.initial}
      animate={config.animate}
      exit={config.exit}
      transition={reduceMotion ? { duration: 0 } : SWIPE_SETTLE}
      className={cn(
        "drawer__content pointer-events-auto flex flex-col z-50 bg-sidebar text-foreground",
        {
          right: "fixed inset-y-0 right-0 h-full w-full max-w-full sm:w-[250px] sm:max-w-[250px] sm:max-w-full border-l-0 sm:border-l border-border/80",
          left: "fixed inset-y-0 left-0 h-full w-full max-w-full sm:w-[250px] sm:max-w-[250px] sm:max-w-full border-r-0 sm:border-r border-border/80",
          top: "fixed inset-x-0 top-0 max-h-[85vh] w-full border-b border-border/80",
          bottom: "fixed inset-x-0 bottom-0 max-h-[85vh] w-full border-t border-border/80",
        }[currentPlacement],
        `drawer__content--${currentPlacement}`,
        className
      )}
    >
      {children}
    </motion.div>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Dialog
// ----------------------------------------------------------------------------
export interface DrawerDialogProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const DrawerDialog = forwardRef<HTMLDivElement, DrawerDialogProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "drawer__dialog flex flex-col h-full w-full overflow-hidden select-none bg-sidebar [touch-action:inherit]",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
DrawerDialog.displayName = "Drawer.Dialog";

// ----------------------------------------------------------------------------
// Drawer.Handle
// ----------------------------------------------------------------------------
export interface DrawerHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

function DrawerHandle({ className, ...props }: DrawerHandleProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "drawer__handle flex h-8 w-full justify-center items-center touch-none shrink-0 cursor-grab active:cursor-grabbing",
        className
      )}
      {...props}
    >
      <span className="h-1 w-10 rounded-full bg-muted-foreground" />
    </div>
  );
}

// ----------------------------------------------------------------------------
// Drawer.CloseTrigger
// ----------------------------------------------------------------------------
export interface DrawerCloseTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

function DrawerCloseTrigger({
  className,
  children,
  onClick,
  ...props
}: DrawerCloseTriggerProps) {
  const { close } = useDrawer();

  return (
    <button
      type="button"
      onClick={(e) => {
        close();
        onClick?.(e);
      }}
      aria-label="Close drawer"
      className={cn(
        "drawer__close-trigger w-10 h-10 rounded-full bg-background border border-border/80 dark:border-none text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground",
        className
      )}
      {...props}
    >
      {children || <X className="w-5 h-5" />}
    </button>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Header
// ----------------------------------------------------------------------------
export interface DrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

function DrawerHeader({ className, children, ...props }: DrawerHeaderProps) {
  return (
    <div
      className={cn(
        "drawer__header flex items-center justify-between px-5 py-4 border-b border-border/80 shrink-0",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Heading
// ----------------------------------------------------------------------------
export interface DrawerHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  className?: string;
}

function DrawerHeading({ className, children, ...props }: DrawerHeadingProps) {
  return (
    <h2
      className={cn(
        "drawer__heading text-[17px] font-semibold tracking-tight text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Body
// ----------------------------------------------------------------------------
export interface DrawerBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

function DrawerBody({ className, children, ...props }: DrawerBodyProps) {
  return (
    <div
      className={cn(
        "drawer__body flex-1 overflow-y-auto p-4 scrollbar-thin [touch-action:inherit]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Drawer.Footer
// ----------------------------------------------------------------------------
export interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

function DrawerFooter({ className, children, ...props }: DrawerFooterProps) {
  const { close } = useDrawer();

  // Recursively inspect and attach close action to elements with slot="close"
  const enhancedChildren = React.Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const props = child.props as any;
    if (props.slot === "close") {
      return cloneElement(child, {
        onClick: (e: any) => {
          props.onClick?.(e);
          close();
        },
      } as any);
    }
    return child;
  });

  return (
    <div
      className={cn(
        "drawer__footer px-5 py-3 border-t border-border/80 flex items-center justify-between gap-2 shrink-0 bg-background",
        className
      )}
      {...props}
    >
      {enhancedChildren}
    </div>
  );
}

// Compound attachment
export const Drawer = Object.assign(DrawerRoot, {
  Backdrop: DrawerBackdrop,
  Content: DrawerContent,
  Dialog: DrawerDialog,
  Handle: DrawerHandle,
  CloseTrigger: DrawerCloseTrigger,
  Header: DrawerHeader,
  Heading: DrawerHeading,
  Body: DrawerBody,
  Footer: DrawerFooter,
});

// Files Drawer & Preview Components
// File Item Row

function FileItemRow({
  file,
  onSelect,
}: {
  file: FileItem;
  onSelect: () => void;
}) {
  const fileName = file.name || file.filename || "File";
  const ext = getFileExtension(file) || "file";
  const { Icon } = getFileIconInfo(file);
  const isImg = isImageFile(file);
  const fileUrl = getFileUrl(file);

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group w-full flex items-center gap-3.5 px-3 py-1.5 rounded-xl hover:bg-secondary dark:hover:bg-[#202020] active:bg-secondary dark:active:bg-[#202020]/80 transition-colors text-left cursor-pointer outline-none focus:outline-none focus-visible:ring-1.5 focus-visible:ring-foreground"
      title={`${fileName}`}
    >
      {/* File Icon Squircle */}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-border/80 dark:border-none overflow-hidden">
        {isImg && fileUrl ? (
          <img
            src={fileUrl}
            alt={fileName}
            className="w-full h-full object-cover select-none"
          />
        ) : (
          <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" weight="fill" />
        )}
      </div>

      {/* File Title & Subtitle */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <span className="text-[14.5px] font-medium text-foreground truncate leading-snug group-hover:text-foreground">
          {fileName}
        </span>
        <span className="text-[12.5px] text-muted-foreground truncate uppercase leading-tight">
          {ext}
        </span>
      </div>
    </button>
  );
}

// ============================================================================
// File Preview In-Page Viewer
// Fits inside c/[id] page while keeping sidebar and chat input pill intact
// ============================================================================

export function FilePreviewViewer({
  file,
  onClose,
  showHeader = false,
}: {
  file: File | FileItem | null;
  onClose?: () => void;
  showHeader?: boolean;
}) {
  const [fileUrl, setFileUrl] = useState<string>("");
  const [textContent, setTextContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!file) {
      setFileUrl("");
      setTextContent(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    let createdBlobUrl = "";
    const resolvedUrl =
      file instanceof File
        ? (createdBlobUrl = URL.createObjectURL(file))
        : getFileUrl(file);
    setFileUrl(resolvedUrl);

    // If text or code file, read content
    if (isTextOrCodeFile(file)) {
      if (file instanceof File) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setTextContent((e.target?.result as string) || "");
          setIsLoading(false);
        };
        reader.onerror = () => setIsLoading(false);
        reader.readAsText(file);
      } else if (
        typeof file === "object" &&
        file !== null &&
        "content" in file &&
        typeof (file as any).content === "string"
      ) {
        setTextContent((file as any).content);
        setIsLoading(false);
      } else if (resolvedUrl && resolvedUrl.startsWith("http")) {
        fetch(resolvedUrl)
          .then((res) => (res.ok ? res.text() : Promise.reject()))
          .then((text) => {
            setTextContent(text);
            setIsLoading(false);
          })
          .catch(() => {
            setTextContent(null);
            setIsLoading(false);
          });
      } else {
        setTextContent(null);
        setIsLoading(false);
      }
    } else {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 200);
      return () => clearTimeout(timer);
    }

    return () => {
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [file]);

  // ESC closes preview
  useEffect(() => {
    if (!file) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [file, onClose]);

  if (!file) return null;

  const fileName =
    file.name ||
    (typeof file === "object" && file && "filename" in file
      ? (file as any).filename
      : "") ||
    "File";
  const fileExt = getFileExtension(file);
  const { Icon, colorClass, badgeBg } = getFileIconInfo(file);
  const isImg = isImageFile(file);
  const activePreviewKind = isImg ? "image" : "file";
  const isPdf = isPdfFile(file);
  const isText = isTextOrCodeFile(file);

  const handleDownload = () => {
    if (!fileUrl) return;
    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full flex-1 flex flex-col min-h-0 bg-transparent animate-in fade-in-50 duration-200">
      {/* Optional Top Header (only if showHeader is explicitly true) */}
      {showHeader && (
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border/80 bg-background rounded-2xl mx-3 sm:mx-6 mt-1 shrink-0 z-10">
          <div className="flex items-center gap-3 min-w-0 pr-3">
            <span className="text-foreground font-semibold text-[14.5px] sm:text-base truncate">
              {fileName}
            </span>
          </div>

          <div className="flex items-center shrink-0 gap-2">
            {fileUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none select-none shrink-0"
                title={`Download ${activePreviewKind}`}
                aria-label={`Download ${activePreviewKind}`}
              >
                <Download className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="group h-10 w-10 rounded-full bg-background hover:bg-secondary active:bg-secondary border border-border/80 dark:border-none text-foreground flex items-center justify-center transition-colors cursor-pointer outline-none select-none shrink-0"
              title={`Close ${activePreviewKind}`}
              aria-label={`Close ${activePreviewKind}`}
            >
              <X className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            </button>
          </div>
        </div>
      )}

      {/* Center Viewer Area */}
      <div className="flex-1 w-full overflow-y-auto relative flex flex-col items-center justify-center p-3 sm:p-6 min-h-[350px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground py-16">
            <Loader className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Image Preview */}
            {isImg && fileUrl && (
              <div className="w-full flex-1 flex items-center justify-center overflow-hidden p-2 min-h-[300px]">
                <div className="relative inline-block max-w-full max-h-[75dvh] overflow-hidden rounded-2xl border border-border/80 dark:border-none">
                  <img
                    src={fileUrl}
                    alt={fileName}
                    className="max-h-[75dvh] max-w-full object-contain select-none block"
                  />
                </div>
              </div>
            )}

            {/* PDF Preview */}
            {isPdf && fileUrl && (
              <div className="w-full h-[75dvh] max-h-[75dvh] max-w-5xl rounded-2xl overflow-hidden border border-border/80 dark:border-none bg-card my-2">
                <iframe
                  src={fileUrl}
                  title={fileName}
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {/* Text / Markdown / Code Preview */}
            {isText && (
              <div className="w-full max-w-5xl h-[75dvh] max-h-[75dvh] rounded-2xl border border-border/80 dark:border-none bg-[#0d0d0d] overflow-hidden flex flex-col my-2">
                <div className="flex items-center justify-between h-12 sm:h-16 px-4 bg-[#141414] border-b border-neutral-800 text-xs text-muted-foreground font-mono">
                  <span>{fileExt.toUpperCase() || "CODE"}</span>
                </div>
                <div className="flex-1 overflow-auto p-4 sm:p-6 font-mono text-xs sm:text-[13.5px] leading-relaxed text-neutral-200 select-text whitespace-pre">
                  {textContent !== null ? (
                    <code>{textContent}</code>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
                      <FileText className="w-8 h-8 opacity-40" />
                      <span>Preview not available for this document.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Unsupported Binary Format */}
            {!isImg && !isPdf && !isText && (
              <div className="flex flex-col items-center justify-center text-center space-y-4 max-w-md p-6 rounded-2xl border border-border/80 dark:border-none bg-card my-6">
                <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center bg-secondary border border-border/80 dark:border-none", badgeBg)}>
                  <Icon className={cn("w-8 h-8", colorClass)} weight="fill" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-foreground truncate max-w-xs">{fileName}</h3>
                  <p className="text-xs text-muted-foreground">
                    {fileExt.toUpperCase()} file
                  </p>
                </div>
                {fileUrl && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background font-semibold text-sm hover:opacity-90 active:opacity-60 cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    Download File
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Reusable FilesDrawer Component
// ============================================================================

export function FilesDrawer({
  isOpen: controlledIsOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "right",
  backdrop = "blur",
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  files = [],
  title = "Attachments",
  description,
  trigger,
  footer,
  className,
  onFileSelect,
}: FilesDrawerProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(defaultOpen);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const isMobile = useMobilePanelLayout();

  const handleOpenChange = (open: boolean) => {
    if (!isControlled) {
      setInternalIsOpen(open);
    }
    onOpenChange?.(open);
  };

  const handleFileClick = (file: FileItem) => {
    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <>
      {/* Desktop In-Flow Side Panel (>= 1280px) — Matches Image 3 with visible scrollbar, header buttons, and TOC! */}
      {!isMobile && (
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="desktop-files-panel"
              initial={{ width: 0 }}
              animate={{ width: 400 }}
              exit={{ width: 0 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="h-full flex flex-col shrink-0 border-l border-border/80 bg-sidebar select-none overflow-hidden z-20"
            >
            <div className="w-[400px] h-full flex flex-col shrink-0">
              {/* Header */}
              <div className="h-12 sm:h-16 px-4 border-b border-border/80 flex items-center justify-between shrink-0">
                <h2 className="text-base font-semibold text-foreground tracking-tight">
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="w-10 h-10 rounded-full border border-border/80 dark:border-none flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Optional Description */}
              {description && (
                <div className="px-4 pt-2 text-xs text-muted-foreground">
                  {description}
                </div>
              )}

              {/* Body: Vertically Scrollable List of Files */}
              <div className="flex-1 overflow-y-auto p-2 sidebar-scroll">
                {files.length === 0 ? (
                  <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 select-none">
                    <p className="text-sm sm:text-base text-muted-foreground">
                      No attachments in this chat
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {files.map((file, idx) => (
                      <FileItemRow
                        key={file.id || file.url || `${file.name}-${idx}`}
                        file={file}
                        onSelect={() => handleFileClick(file)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      )}

      {/* Mobile Portal Drawer (< 1280px) */}
      {isMobile && (
        <Drawer
          isOpen={isOpen}
          onOpenChange={handleOpenChange}
          placement={placement}
          backdrop={backdrop}
          isDismissable={isDismissable}
          isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        >
          {trigger}

          <Drawer.Backdrop
            variant={backdrop}
            isDismissable={isDismissable}
            isKeyboardDismissDisabled={isKeyboardDismissDisabled}
          >
            <Drawer.Content
              placement={placement}
              className={cn(
                "w-full max-w-full sm:w-[380px] sm:max-w-[380px] bg-sidebar text-foreground border-l-0 sm:border-l border-border/80",
                className
              )}
            >
              <Drawer.Dialog>
                {(placement === "bottom" || placement === "top") && (
                  <Drawer.Handle />
                )}

                {/* Header */}
                <div className="flex items-center justify-between h-12 sm:h-16 px-4 border-b border-border/80 shrink-0">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    {title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    className="w-10 h-10 rounded-full border border-border/80 dark:border-none flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary transition-colors cursor-pointer outline-none focus:outline-none"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Optional Description */}
                {description && (
                  <div className="px-4 pt-2 text-xs text-muted-foreground">
                    {description}
                  </div>
                )}

                {/* Body: Vertically Scrollable List of Files matching desktop p-2 */}
                <div className="flex-1 overflow-y-auto p-2 sidebar-scroll [touch-action:inherit]">
                  {files.length === 0 ? (
                    <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 select-none">
                      <p className="text-sm sm:text-base text-muted-foreground">
                        No attachments in this chat
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {files.map((file, idx) => (
                        <FileItemRow
                          key={file.id || file.url || `${file.name}-${idx}`}
                          file={file}
                          onSelect={() => handleFileClick(file)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </Drawer.Dialog>
            </Drawer.Content>
          </Drawer.Backdrop>
        </Drawer>
      )}
    </>
  );
}

// Component aliases for HeroUI parity and requirements
export { FilesDrawer as Files };

// Profile Edit Drawer Component

export interface EditProfileDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentName: string;
  currentUsername: string;
  currentAvatarUrl: string | null;
  currentAvatarShape?: AvatarShapeId;
  onProfileUpdated?: (updated: {
    name: string;
    username: string;
    avatarUrl: string | null;
    avatarShape?: AvatarShapeId;
  }) => void;
}

export function EditProfileDrawer({
  isOpen,
  onOpenChange,
  currentName,
  currentUsername,
  currentAvatarUrl,
  currentAvatarShape = "circle",
  onProfileUpdated,
}: EditProfileDrawerProps) {
  const { user, refreshSession } = useAuth();
  const [name, setName] = useState(currentName);
  const [username, setUsername] = useState(currentUsername);
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: usernameScrollMaskClass,
    updateScrollMask: updateUsernameScrollMask,
  } = useInputScrollMask(usernameInputRef, [username, isOpen]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentAvatarUrl);
  const [selectedShape, setSelectedShape] = useState<AvatarShapeId>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("closeai_avatar_shape") as AvatarShapeId | null;
      if (cached && AVATAR_SHAPES.some((s) => s.id === cached)) return cached;
    }
    return (user?.user_metadata?.avatar_shape as AvatarShapeId) || currentAvatarShape || "circle";
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const isMobile = useMobilePanelLayout();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state whenever drawer opens with fresh props
  useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setUsername(currentUsername);
      setAvatarUrl(currentAvatarUrl);
      const userShape =
        (user?.user_metadata?.avatar_shape as AvatarShapeId) ||
        currentAvatarShape ||
        ((typeof window !== "undefined" &&
          (localStorage.getItem("closeai_avatar_shape") as AvatarShapeId)) ||
          "circle");
      setSelectedShape(userShape);
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  }, [isOpen, currentName, currentUsername, currentAvatarUrl, currentAvatarShape, user]);

  // Clean up blob URL on close
  useEffect(() => {
    if (!isOpen && previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
  }, [isOpen, previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    const newPreview = URL.createObjectURL(file);
    setPreviewUrl(newPreview);
    setAvatarUrl(newPreview);
  };

  const activeAvatar = previewUrl || avatarUrl;
  const nameChanged = name.trim() !== currentName.trim();
  const usernameChanged = username.trim() !== currentUsername.trim();
  const avatarChanged = Boolean(selectedFile) || avatarUrl !== currentAvatarUrl;
  const initialShape =
    (user?.user_metadata?.avatar_shape as AvatarShapeId) ||
    currentAvatarShape ||
    "circle";
  const shapeChanged = selectedShape !== initialShape;
  const hasChanges = nameChanged || usernameChanged || avatarChanged || shapeChanged;

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmedName = name.trim();
    const trimmedUsername = username.trim().replace(/^@/, "");

    if (!trimmedName) {
      toast.error("Name cannot be empty");
      return;
    }
    if (!trimmedUsername) {
      toast.error("Username cannot be empty");
      return;
    }

    setSaving(true);
    try {
      let finalAvatarUrl = avatarUrl;

      // 1. Upload new file if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        const res = await fetch("/api/user/avatar", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to upload avatar");
        }
        finalAvatarUrl = data.avatar_url;
      }

      // 2. Update Supabase profiles table
      if (user?.id) {
        await supabase
          .from("profiles")
          .update({
            name: trimmedName,
            username: trimmedUsername,
            avatar_url: finalAvatarUrl,
            avatar_shape: selectedShape,
          })
          .eq("id", user.id);
      }

      // 3. Update Supabase auth user metadata
      const { error: authErr } = await supabase.auth.updateUser({
        data: {
          name: trimmedName,
          full_name: trimmedName,
          username: trimmedUsername,
          avatar_url: finalAvatarUrl,
          avatar_shape: selectedShape,
        },
      });

      if (authErr) {
        toast.error(authErr.message);
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("closeai_avatar_shape", selectedShape);
      }

      await refreshSession();
      toast.success("Profile updated");

      onProfileUpdated?.({
        name: trimmedName,
        username: trimmedUsername,
        avatarUrl: finalAvatarUrl,
        avatarShape: selectedShape,
      });

      // Automatically close drawer on save
      onOpenChange(false);
    } catch (err: any) {
      console.error("Save profile error:", err);
      toast.error(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  // Shared inner content for Photo & Details
  const drawerBodyContent = (
    <div className="space-y-4">
      <AvatarShapeDefs />

      {/* Photo Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Photo</h3>
        <div className="rounded-2xl border border-border/80 dark:border-none bg-white dark:bg-[#101010] overflow-hidden">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Upload photo button: full-width, edge-to-edge hover filling the top section with divider */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group w-full flex items-center justify-between rounded-t-2xl px-4 py-3.5 text-sm font-medium text-foreground hover:bg-secondary dark:hover:[#202020] active:bg-secondary dark:active:bg-neutral-800 transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]"
          >
            <span>Upload photo</span>
            <ImageIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
          </button>

          {/* 5 Avatar Shape Options Row (Circle, Flower, Squircle, Oval, Badge) — full-width, edge-to-edge distribution */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between w-full select-none">
              {AVATAR_SHAPES.map((shape) => {
                const isSelected = selectedShape === shape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => setSelectedShape(shape.id)}
                    className="relative group shrink-0 focus-visible:outline-none cursor-pointer"
                    aria-pressed={isSelected}
                    aria-label={`Select ${shape.label} shape`}
                    title={shape.label}
                  >
                    <span
                      aria-hidden="true"
                      style={getAvatarClipStyle(shape.id)}
                      className="pointer-events-none absolute -inset-1 hidden bg-foreground group-focus-visible:block"
                    >
                      <span style={getAvatarClipStyle(shape.id)} className="absolute inset-0.5 bg-white dark:bg-[#101010]" />
                    </span>
                    <div
                      style={getAvatarClipStyle(shape.id)}
                      className={cn(
                        "relative w-10 h-10 bg-secondary flex items-center justify-center overflow-hidden transition-all duration-150",
                        !isSelected && "hover:opacity-90"
                      )}
                    >
                      {activeAvatar ? (
                        <img
                          src={activeAvatar}
                          alt={shape.label}
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                      ) : (
                        <span className="text-lg font-bold text-foreground">
                          {name.charAt(0).toUpperCase() || "U"}
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center pointer-events-none">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Profile */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Profile</h3>
        <div className="rounded-2xl border border-border/80 dark:border-none bg-white dark:bg-[#101010] p-4 space-y-4">
          {/* Name Input */}
          <div className="space-y-1.5">
            <Label htmlFor="drawer-profile-name" className="text-xs text-muted-foreground">
              Name
            </Label>
            <Input
              id="drawer-profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-10 text-sm rounded-full bg-secondary border-border/80 dark:border-none text-foreground"
            />
          </div>

          {/* Username Input */}
          <div className="space-y-1.5">
            <Label htmlFor="drawer-profile-username" className="text-xs text-muted-foreground">
              Username
            </Label>
            <div className="flex items-center h-10 w-full rounded-full border border-border/80 dark:border-none bg-secondary px-3">
              <span className="text-sm text-muted-foreground font-normal select-none pointer-events-none shrink-0 translate-y-[1px]">
                @
              </span>
              <input
                ref={usernameInputRef}
                id="drawer-profile-username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.replace(/[@\s]/g, ""))
                }
                onScroll={updateUsernameScrollMask}
                placeholder="username"
                className={cn(
                  "h-full w-full min-w-0 bg-transparent border-0 outline-none p-0 pl-0 text-sm text-foreground font-normal placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus-visible:outline-none",
                  usernameScrollMaskClass
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop In-Flow Side Panel (>= 1280px) — Slides in next to profile stream */}
      {!isMobile && (
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="desktop-edit-profile-panel"
              initial={{ width: 0 }}
              animate={{ width: 400 }}
              exit={{ width: 0 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="h-full flex flex-col shrink-0 border-l border-border/80 bg-sidebar select-none overflow-hidden z-20"
            >
              <div className="w-[400px] h-full flex flex-col shrink-0">
                {/* Header: Title on left, Cancel + Save on right (size matching file drawer close button) */}
                <div className="h-12 sm:h-16 px-4 border-b border-border/80 flex items-center justify-between shrink-0">
                  <h2 className="text-base font-semibold text-foreground tracking-tight">
                    Edit profile
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="h-10 px-4 rounded-full text-sm sm:text-base font-normal text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar disabled:opacity-60 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      disabled={saving || !hasChanges || !name.trim() || !username.trim()}
                      className="h-10 px-5 min-w-[76px] rounded-full bg-foreground text-background text-sm sm:text-base font-medium hover:opacity-90 active:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar disabled:opacity-60 disabled:hover:opacity-60 disabled:cursor-not-allowed flex items-center justify-center select-none"
                    >
                      <LoadingButtonLabel loading={saving}>Save</LoadingButtonLabel>
                    </button>
                  </div>
                </div>

                {/* Body: Vertically Scrollable */}
                <div className="flex-1 overflow-y-auto px-4 pt-2.5 pb-5">
                  {drawerBodyContent}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Mobile Portal Drawer (< 1280px) */}
      {isMobile && (
        <Drawer isOpen={isOpen} onOpenChange={onOpenChange} placement="right" backdrop="blur">
          <Drawer.Backdrop>
            <Drawer.Content className="w-full max-w-full sm:w-[380px] sm:max-w-[380px] bg-sidebar text-foreground border-l-0 sm:border-l border-border/80">
              <Drawer.Dialog>
                {/* Header: Title on left, Cancel + Save on right */}
                <div className="flex items-center justify-between h-12 sm:h-16 px-4 border-b border-border/80 shrink-0">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    Edit profile
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="h-10 px-4 rounded-full text-sm sm:text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary active:bg-secondary border border-border/80 dark:border-white/10 flex items-center justify-center transition-colors cursor-pointer outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar disabled:opacity-60 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      disabled={saving || !hasChanges || !name.trim() || !username.trim()}
                      className="h-10 px-5 min-w-[76px] rounded-full bg-foreground text-background text-sm sm:text-base font-medium hover:opacity-90 active:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar disabled:opacity-60 disabled:hover:opacity-60 disabled:cursor-not-allowed flex items-center justify-center select-none"
                    >
                      <LoadingButtonLabel loading={saving}>Save</LoadingButtonLabel>
                    </button>
                  </div>
                </div>

                {/* Body */}
                <Drawer.Body className="px-4 pt-2.5 pb-5">
                  {drawerBodyContent}
                </Drawer.Body>
              </Drawer.Dialog>
            </Drawer.Content>
          </Drawer.Backdrop>
        </Drawer>
      )}
    </>
  );
}

export default FilesDrawer;
