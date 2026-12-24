"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as Menu from "@radix-ui/react-menu";
import * as Popover from "@radix-ui/react-popover";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { OverflowMarquee } from "@/components/ui/animated";
import { DESKTOP_MENU_GAP, MenuScrollArea } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Check, ChevronLeft, ChevronRight, RotateCcw, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const efforts = ["Light", "Medium", "High", "Extra High"];
export type Speed = "Standard" | "Fast";

export const DEFAULT_MODEL = "Gemini 3.8 flash";
const astra = "GPT-6.3 Astra";
const sol = "GPT-6.2 Sol";
const terra = "GPT-6.1 Terra";
const CURRENT_MODELS = ["Default", astra, "GPT-6.2 Astra", DEFAULT_MODEL];
const OLDER_MODELS = [sol, terra, "GPT-6 Astra"];

export const VARIANTS = [
  { model: DEFAULT_MODEL, tier: 0 },
  { model: terra, tier: 0 },
  { model: sol, tier: 0 },
  { model: "GPT-6.2 Astra", tier: 0 },
  { model: astra, tier: 0 },
];
export const DEFAULT_VARIANT = VARIANTS.findIndex(({ model }) => model === DEFAULT_MODEL);

export function supportsFast(selection: string, variant: number) {
  if (selection === DEFAULT_MODEL) return false;
  return selection !== "Default" || VARIANTS[variant]?.model === astra;
}

const position = { align: "center", sideOffset: 5, collisionPadding: 8 } as const;
// Starting phase and vertical position, in percent of the filled track.
const specks = [
  [6, 24], [11, 65], [20, 53], [25, 77], [29, 32], [34, 51],
  [40, 23], [52, 67], [59, 38], [66, 62], [70, 81], [82, 25], [94, 57],
];

// The global Tooltip root suppresses all tooltips inside dialogs, including popovers.
function ControlTip({ label, detail, children }: {
  label: string;
  detail?: string;
  children: React.ReactElement;
}) {
  return (
    <TooltipPrimitive.Root delayDuration={150} disableHoverableContent>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipContent
        side="top"
        sideOffset={8}
        className="pointer-events-none rounded-[25px] sm:rounded-3xl text-[13px] font-semibold leading-[18px]"
      >
        {label}
        {detail && <span className="block text-base font-medium text-muted-foreground">{detail}</span>}
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
}


interface ModelSelectorProps {
  composerRef: React.RefObject<HTMLDivElement>;
  onLoginRequired?: () => void;
  model: string;
  tier: number;
  fast: boolean;
  variant: number;
  onVariantChange: (index: number) => void;
  onTierChange: (tier: number) => void;
  onModelChange: (model: string) => void;
  onFastChange: (fast: boolean) => void;
}

export default function ModelSelector({
  composerRef, onLoginRequired, model, tier, variant, fast, onModelChange, onFastChange, onVariantChange, onTierChange,
}: ModelSelectorProps) {
  const [view, setView] = useState<"closed" | "controls" | "list" | "older">("closed");
  const [olderOpen, setOlderOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [inlineOlder, setInlineOlder] = useState(true);
  const [labelActive, setLabelActive] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  // Radix observes the actual anchor, including changes to the message area's width.
  const anchor = narrow ? composerRef : trigger;
  const modelButton = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [directDrag, setDirectDrag] = useState(false);
  const gesture = useRef<{ id: number; start: number; width: number; offset: number; x: number } | null>(null);
  const automatic = model === "Default";
  const simple = model === DEFAULT_MODEL;
  const action = automatic || simple || onLoginRequired ? "Select model" : "Select effort";
  const stops = automatic ? VARIANTS : efforts;
  const last = stops.length - 1;
  const selected = automatic ? variant : Math.min(tier, last);
  const positionIndex = drag ?? selected;
  const index = Math.round(positionIndex);
  const current = automatic ? VARIANTS[index].model : model;
  const name = current.replace(/^GPT-/, "");
  const effort = efforts[automatic ? VARIANTS[index].tier : index];
  const modelLabel = useMemo(
    () => <>{name}{current !== DEFAULT_MODEL && <> <span className="opacity-65">{effort}</span></>}</>,
    [name, effort, current]
  );
  const showFast = supportsFast(model, index);
  const activeFast = fast && showFast;
  const center = `calc(14px + (100% - 28px) * ${positionIndex / last})`;

  function commit(next: number) {
    const value = Math.min(last, Math.max(0, Math.round(next)));
    if (automatic) onVariantChange(value);
    else onTierChange(value);
  }

  function dragPosition(x: number) {
    const { start, offset, width } = gesture.current!;
    return Math.max(0, Math.min(last, (x - start - offset) * last / width));
  }

  const open = view !== "closed";
  const listing = view === "list" || view === "older";

  useEffect(() => {
    if (view !== "controls") {
      gesture.current = null;
      setDrag(null);
      setDirectDrag(false);
    }
  }, [view]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const resize = () => {
      setNarrow(media.matches);
      const pill = composerRef.current?.getBoundingClientRect();
      const button = trigger.current?.getBoundingClientRect();
      if (pill && button) {
        const center = (button.left + button.right) / 2;
        const rightSpace = pill.right - center - 140;
        setInlineOlder(media.matches || rightSpace < 305);
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (composerRef.current) observer.observe(composerRef.current);
    if (trigger.current) observer.observe(trigger.current);
    media.addEventListener("change", resize);
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "m") {
        event.preventDefault();
        if (event.repeat) return;
        if (onLoginRequired) onLoginRequired();
        else setView((v) => v === "closed" ? model === DEFAULT_MODEL ? "list" : "controls" : "closed");
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => {
      media.removeEventListener("change", resize);
      observer.disconnect();
      document.removeEventListener("keydown", shortcut);
    };
  }, [onLoginRequired, composerRef, model]);

  function switchList(next: "list" | "older") {
    setView(next);
    requestAnimationFrame(() => {
      const target = next === "older" ? '[role="menuitemradio"]' : '[role="menuitem"]';
      menu.current?.querySelector<HTMLElement>(target)?.focus();
    });
  }

  const choices = (options: string[]) => (
    <Menu.RadioGroup value={model} onValueChange={(next) => { onModelChange(next); setView(next === DEFAULT_MODEL ? "closed" : "controls"); }}>
      {options.map((name) => (
        <Menu.RadioItem key={name} value={name} className="group/model-row flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 outline-none hover:bg-secondary focus-visible:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary dark:hover:bg-[#202020] dark:focus-visible:bg-[#202020] dark:data-[highlighted]:bg-[#202020] dark:data-[state=open]:bg-[#202020]" onSelect={(event) => { event.preventDefault(); if (name === DEFAULT_MODEL) { if (model === name) onModelChange(name); setView("closed"); } }}>
          {name}
          <Menu.ItemIndicator className="ml-auto"><Check className="shrink-0 text-muted-foreground group-hover/model-row:text-foreground group-focus-visible/model-row:text-foreground group-data-[highlighted]/model-row:text-foreground group-data-[state=open]/model-row:text-foreground" size={20} /></Menu.ItemIndicator>
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );

  const divider = <Menu.Separator className="mx-2 my-2 h-px bg-neutral-500/20" />;
  const olderLabel = (
    <>
      Older models
      <ChevronRight size={20} className="shrink-0 text-muted-foreground group-hover/model-row:text-foreground group-focus-visible/model-row:text-foreground group-data-[highlighted]/model-row:text-foreground group-data-[state=open]/model-row:text-foreground ml-auto" />
    </>
  );

  return (
    <Menu.Root modal={false} open={listing} onOpenChange={(next) => !next && setView("closed")}>
      <Menu.Anchor virtualRef={anchor} />
      <Popover.Root
        open={view === "controls"}
        onOpenChange={(next) => {
          if (next && onLoginRequired) onLoginRequired();
          else setView(next ? simple ? "list" : "controls" : "closed");
        }}
      >
        <Popover.Anchor virtualRef={anchor} />
        <Tooltip>
          <TooltipTrigger asChild>
            <Popover.Trigger asChild>
              <button
                ref={trigger}
                type="button"
                aria-label={onLoginRequired ? `Select model, ${current}, log in required` : `${action}, ${current}${current === DEFAULT_MODEL ? "" : `, ${effort}`}${fast ? ", faster mode" : ""}`}
                aria-keyshortcuts="Control+Shift+M Meta+Shift+M"
                aria-expanded={open}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setLabelActive(true);
                }}
                onPointerDown={() => setLabelActive(true)}
                onPointerUp={(event) => {
                  if (event.pointerType !== "mouse") setLabelActive(false);
                }}
                onPointerLeave={() => setLabelActive(false)}
                onPointerCancel={() => setLabelActive(false)}
                className={cn(
                  "h-10 min-w-0 max-w-[min(42vw,210px)] rounded-full flex items-center justify-center gap-1 px-3 text-[15px] transition-colors cursor-pointer",
                  "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2",
                  "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]",
                  open ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  onLoginRequired && "dark:hover:bg-[#404040]"
                )}
              >
                {!open && fast && <Zap size={20} fill="currentColor" className="shrink-0" />}
                <OverflowMarquee active={!open && labelActive} text={open ? action : onLoginRequired ? name : modelLabel} />
              </button>
            </Popover.Trigger>
          </TooltipTrigger>
          {!open && (
            <TooltipContent side="top" sideOffset={5} className="text-base">
              {action}
            </TooltipContent>
          )}
        </Tooltip>
        <Popover.Portal>
          <Popover.Content
            {...position}
            aria-label="Model controls"
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              modelButton.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => { if (listing) event.preventDefault(); }}
            className={cn("z-[100] rounded-[25px] sm:rounded-3xl border border-border/80 bg-white dark:bg-[#101010] text-foreground text-base outline-none px-[11px] pb-[9px]", narrow ? "w-[var(--radix-popper-anchor-width)]" : "w-[280px]")}
          >
            <div className={cn("relative flex items-center justify-center", automatic || simple ? "h-[45px]" : "h-14")}>
              {showFast && (
                <ControlTip label="Fast">
                  <button
                    type="button"
                    aria-label="Fast"
                    aria-pressed={activeFast}
                    onClick={() => onFastChange(!fast)}
                    className={cn("absolute top-1 grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]", "-left-2", activeFast && "text-blue-600 dark:text-[#94c3ef]")}
                  >
                    <Zap size={20} fill="currentColor" strokeWidth={2.5} />
                  </button>
                </ControlTip>
              )}
              <button
                ref={modelButton}
                type="button"
                aria-haspopup="menu"
                className={cn("group/model-row flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 outline-none hover:bg-secondary focus-visible:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary dark:hover:bg-[#202020] dark:focus-visible:bg-[#202020] dark:data-[highlighted]:bg-[#202020] dark:data-[state=open]:bg-[#202020]", "absolute top-1 max-w-[calc(100%-44px)] gap-1 px-2", !automatic && "absolute top-1 h-10 flex-col justify-center gap-0")}
                onClick={() => setView("list")}
              >
                {automatic || simple ? (
                  <>
                    <span className="truncate font-semibold">{name}</span>
                    {current !== DEFAULT_MODEL && <span className="shrink-0 opacity-50">{effort}</span>}
                    <ChevronRight size={20} className="shrink-0 text-muted-foreground group-hover/model-row:text-foreground group-focus-visible/model-row:text-foreground group-data-[highlighted]/model-row:text-foreground group-data-[state=open]/model-row:text-foreground" />
                  </>
                ) : (
                  <>
                    <span className="font-semibold">{effort}</span>
                    <span className="flex items-center text-base"><span className="opacity-60">{name}</span><ChevronRight size={20} className="shrink-0 text-muted-foreground group-hover/model-row:text-foreground group-focus-visible/model-row:text-foreground group-data-[highlighted]/model-row:text-foreground group-data-[state=open]/model-row:text-foreground" /></span>
                  </>
                )}
              </button>
              {!automatic && (
                <ControlTip label="Reset">
                  <button
                    type="button"
                    aria-label="Reset"
                    className={cn("absolute top-1 grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010]", "-right-2")}
                    onClick={() => {
                      onModelChange("Default");
                      modelButton.current?.focus({ preventScroll: true });
                    }}
                  >
                    <RotateCcw size={20} />
                  </button>
                </ControlTip>
              )}
            </div>
            {!simple && <div
              role="slider"
              tabIndex={0}
              aria-label={automatic ? "Model" : "Effort"}
              aria-valuemin={0}
              aria-valuemax={last}
              aria-valuenow={index}
              aria-valuetext={automatic ? current === DEFAULT_MODEL ? current : `${current} ${effort}` : effort}
              aria-description={automatic ? undefined : "Effort preference only. The current API does not support distinct reasoning levels."}
              className={cn("group relative flex h-7 w-full touch-none select-none items-center outline-none", drag !== null ? "cursor-grabbing" : "cursor-pointer")}
              onKeyDown={(event) => {
                const keys: Record<string, number> = {
                  ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1,
                  Home: 0, End: last,
                };
                if (Object.hasOwn(keys, event.key)) {
                  event.preventDefault();
                  if (!gesture.current) commit(keys[event.key]);
                }
              }}
              onPointerDown={(event) => {
                if (event.button !== 0 || gesture.current) return;
                const node = event.currentTarget;
                node.focus({ preventScroll: true });
                node.setPointerCapture(event.pointerId);
                const bounds = node.getBoundingClientRect();
                const start = bounds.left + 14;
                const width = Math.max(1, bounds.width - 28);
                const delta = event.clientX - (start + selected * width / last);
                const onThumb = Math.abs(delta) <= 14;
                gesture.current = { id: event.pointerId, start, width, offset: onThumb ? delta : 0, x: event.clientX };
                setDirectDrag(onThumb);
                setDrag(dragPosition(event.clientX));
              }}
              onPointerMove={(event) => {
                if (gesture.current?.id === event.pointerId) {
                  if (Math.abs(event.clientX - gesture.current.x) > 3) setDirectDrag(true);
                  setDrag(dragPosition(event.clientX));
                }
              }}
              onPointerUp={(event) => {
                if (gesture.current?.id !== event.pointerId) return;
                commit(dragPosition(event.clientX));
                gesture.current = null;
                setDrag(null);
                setDirectDrag(false);
              }}
              onLostPointerCapture={() => {
                gesture.current = null;
                setDrag(null);
                setDirectDrag(false);
              }}
            >
              <span className="relative isolate h-6 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-[#393939]">
                <span
                  className={cn(
                    "pointer-events-none absolute inset-0 bg-[#3485d9]",
                    !directDrag && "motion-safe:transition-[clip-path] duration-200"
                  )}
                  style={{ clipPath: `inset(0 calc(14px + (100% - 28px) * ${1 - positionIndex / last}) 0 0)` }}
                >
                  <span aria-hidden className={cn("absolute inset-0 motion-safe:transition-opacity duration-200", !activeFast && "opacity-0")}>
                    {specks.map(([phase, y], i) => {
                      const duration = 2.3 + (i % 5) * 0.28;
                      return (
                        <span
                          key={i}
                          className="absolute left-0 w-full motion-safe:animate-[model-sparkle_linear_infinite]"
                          style={{
                            top: `${y}%`,
                            animationDelay: `-${duration * phase / 100}s`,
                            animationDuration: `${duration}s`,
                            animationPlayState: activeFast ? "running" : "paused",
                          }}
                        >
                          <span className="block h-0.5 w-0.5 rounded-full bg-white/70" />
                        </span>
                      );
                    })}
                  </span>
                </span>
                {stops.map((_, i) => {
                  const filled = i < positionIndex;
                  const orbit = activeFast && filled;
                  return (
                    <span
                      key={i}
                      aria-hidden
                      className="group/stop absolute inset-y-0 grid w-6 -translate-x-1/2 place-items-center"
                      style={{ left: `calc(14px + (100% - 28px) * ${i / last})` }}
                    >
                      {/* Each stop rotates around its own center, staggered along the track. */}
                      <span
                        className="motion-safe:animate-[model-orbit_1.6s_linear_infinite]"
                        style={{
                          animationPlayState: orbit ? "running" : "paused",
                          animationDelay: `-${i * 0.7}s`,
                        }}
                      >
                        <span className={cn(
                          "block h-1 w-1 rounded-full",
                          !directDrag && "motion-safe:transition-[transform,background-color] duration-200",
                          orbit
                            ? "bg-white/90 motion-safe:translate-y-[6.5px] scale-[0.65]"
                            : "group-hover/stop:scale-[1.75]",
                          !orbit && (filled ? "bg-white/40" : "bg-neutral-500/60")
                        )} />
                      </span>
                    </span>
                  );
                })}
              </span>
              <span
                style={{ left: center }}
                className={cn(
                  "absolute h-7 w-7 -translate-x-1/2 rounded-full bg-white group-focus-visible:ring-2 group-focus-visible:ring-blue-400",
                  directDrag
                    ? "cursor-grabbing scale-[1.15] motion-safe:transition-transform duration-200"
                    : "cursor-grab [@media(hover:hover)]:hover:scale-[1.15] active:scale-[1.15] motion-safe:transition-[left,transform] duration-200"
                )}
              />
            </div>}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <Menu.Portal>
        <Menu.Content
          ref={menu}
          {...position}
          aria-label="Select model"
          className={cn(
            "z-[100] rounded-[25px] sm:rounded-3xl border border-border/80 bg-white dark:bg-[#101010] text-foreground text-base outline-none",
            narrow ? "w-[var(--radix-popper-anchor-width)]" : "w-[280px] max-w-[var(--radix-popper-available-width)]",
            "max-h-[var(--radix-popper-available-height)] flex flex-col overflow-hidden p-1.5"
          )}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            if (view === "older") switchList("list");
            else setView("controls");
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (view === "closed") trigger.current?.focus();
          }}
        >
          <MenuScrollArea>
            {view === "older" ? (
              <>
                <Menu.Item className="group/model-row flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 outline-none hover:bg-secondary focus-visible:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary dark:hover:bg-[#202020] dark:focus-visible:bg-[#202020] dark:data-[highlighted]:bg-[#202020] dark:data-[state=open]:bg-[#202020]" onSelect={(event) => { event.preventDefault(); switchList("list"); }}>
                  <ChevronLeft size={20} className="shrink-0 text-muted-foreground group-hover/model-row:text-foreground group-focus-visible/model-row:text-foreground group-data-[highlighted]/model-row:text-foreground group-data-[state=open]/model-row:text-foreground" /> Older models
                </Menu.Item>
                {divider}
                {choices(OLDER_MODELS)}
              </>
            ) : (
              <>
                <Menu.Label className="px-2 py-1 text-muted-foreground select-none">Select model</Menu.Label>
                {choices(CURRENT_MODELS)}
                {divider}
                {inlineOlder ? (
                  <Menu.Item className="group/model-row flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 outline-none hover:bg-secondary focus-visible:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary dark:hover:bg-[#202020] dark:focus-visible:bg-[#202020] dark:data-[highlighted]:bg-[#202020] dark:data-[state=open]:bg-[#202020]" onSelect={(event) => { event.preventDefault(); switchList("older"); }}>
                    {olderLabel}
                  </Menu.Item>
                ) : (
                  <Menu.Sub open={olderOpen} onOpenChange={setOlderOpen}>
                    <Menu.SubTrigger className="group/model-row flex h-10 cursor-pointer select-none items-center gap-2 rounded-xl px-2.5 outline-none hover:bg-secondary focus-visible:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary dark:hover:bg-[#202020] dark:focus-visible:bg-[#202020] dark:data-[highlighted]:bg-[#202020] dark:data-[state=open]:bg-[#202020]">{olderLabel}</Menu.SubTrigger>
                    <Menu.Portal>
                      {/* Include the parent's 7px inset and lift the first row by the child's 5px inset. */}
                      <Menu.SubContent
                        sideOffset={7 + DESKTOP_MENU_GAP}
                        alignOffset={-4}
                        collisionPadding={8}
                        className="z-[100] rounded-[25px] sm:rounded-3xl border border-border/80 bg-white dark:bg-[#101010] text-foreground text-base outline-none w-[280px] max-w-[var(--radix-popper-available-width)] p-1.5"
                      >
                        {choices(OLDER_MODELS)}
                      </Menu.SubContent>
                    </Menu.Portal>
                  </Menu.Sub>
                )}
              </>
            )}
          </MenuScrollArea>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
