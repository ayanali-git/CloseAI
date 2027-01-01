'use client';

import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Check, ChevronRight, Circle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

export const DESKTOP_MENU_GAP = 4;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function MenuScrollArea({ children }: React.PropsWithChildren) {
  const maskRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const updateMask = React.useCallback(() => {
    const mask = maskRef.current;
    const viewport = viewportRef.current;
    if (!mask || !viewport) return;

    const { scrollTop, scrollHeight, clientHeight } = viewport;
    const overflow = scrollHeight - clientHeight;
    const isOverflowing = overflow > 1;
    viewport.toggleAttribute("data-scrollable", isOverflowing);
    // Fade the entire scroll viewport (items + native scrollbar) to match the chat input pill.
    mask.classList.toggle("scroll-fade-y", isOverflowing);
    mask.classList.toggle("scroll-fade-top", isOverflowing && scrollTop > 1);
    mask.classList.toggle("scroll-fade-bottom", isOverflowing && overflow - scrollTop > 1);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    updateMask();
    const observer = new ResizeObserver(updateMask);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [updateMask]);

  return (
    <div ref={maskRef} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        ref={viewportRef}
        data-menu-scroll
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto max-sm:data-[scrollable]:pr-1.5"
        onScroll={updateMask}
        onPointerCancelCapture={(event) => {
          // Native touch scrolling cancels the row press. Clear its highlight together with its login label.
          const viewport = event.currentTarget;
          const focused = document.activeElement;
          if (focused?.matches('[role^="menuitem"]') && viewport.contains(focused)) {
            viewport.closest<HTMLElement>('[role="menu"]')?.focus({ preventScroll: true });
          }
        }}
      >
        <div ref={contentRef}>
          {children}
        </div>
      </div>
    </div>
  );
}

const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const DropdownMenuGroup = DropdownMenuPrimitive.Group;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean;
    chevronClassName?: string;
  }
>(({ className, inset, chevronClassName, children, onPointerMove, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    onPointerMove={(e) => {
      e.currentTarget.focus();
      onPointerMove?.(e);
    }}
    className={cn(
      'flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-base outline-none transition-colors duration-75 hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary data-[state=open]:bg-secondary text-foreground group focus:outline-none focus:ring-0 ring-0 text-left',
      inset && 'pl-8',
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className={cn("ml-auto h-5 w-5 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors", chevronClassName)} />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName;

export interface DropdownMenuSubContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> {
  isGuest?: boolean;
}

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  DropdownMenuSubContentProps
>(({ className, sideOffset = 8, alignOffset = -4, isGuest: isGuestProp, ...props }, ref) => {
  let isGuest = isGuestProp;
  if (isGuest === undefined) {
    try {
      const { user, loading } = useAuth();
      isGuest = !loading && !user;
    } catch {
      isGuest = false;
    }
  }

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={ref}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className={cn(
          'z-[9999] min-w-[10rem] overflow-hidden rounded-[25px] sm:rounded-3xl p-1.5 text-foreground outline-none focus:outline-none focus:ring-0',
          isGuest
            ? 'bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10'
            : 'bg-white dark:bg-[#101010] border border-border/80',
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName;

export interface DropdownMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> {
  isGuest?: boolean;
}

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  DropdownMenuContentProps
>(({ className, sideOffset = 8, onCloseAutoFocus, isGuest: isGuestProp, ...props }, ref) => {
  let isGuest = isGuestProp;
  if (isGuest === undefined) {
    try {
      const { user, loading } = useAuth();
      isGuest = !loading && !user;
    } catch {
      isGuest = false;
    }
  }

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        onCloseAutoFocus={(e) => {
          if (onCloseAutoFocus) {
            onCloseAutoFocus(e);
          } else {
            e.preventDefault();
          }
        }}
        className={cn(
          'z-[9999] min-w-[8rem] overflow-hidden rounded-[25px] sm:rounded-3xl p-1.5 text-foreground outline-none focus:outline-none focus:ring-0',
          isGuest
            ? 'bg-white dark:bg-[#303030] border border-border/80 dark:border-white/10'
            : 'bg-white dark:bg-[#101010] border border-border/80',
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean;
    useRadixHighlight?: boolean;
  }
>(({ className, inset, useRadixHighlight, onPointerMove, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    onPointerMove={useRadixHighlight ? onPointerMove : (e) => {
      e.currentTarget.focus();
      onPointerMove?.(e);
    }}
    className={cn(
      'relative flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-base outline-none transition-colors duration-75 data-[highlighted]:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-60 text-foreground group focus:outline-none focus:ring-0 ring-0 text-left',
      !useRadixHighlight && 'hover:bg-secondary focus:bg-secondary',
      inset && 'pl-8',
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      'relative flex cursor-pointer select-none items-center rounded-xl py-2 pl-8 pr-3 text-base outline-none transition-colors duration-100 hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-60 text-foreground focus:outline-none focus:ring-0 ring-0 text-left',
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="h-5 w-5 text-foreground" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      'relative flex cursor-pointer select-none items-center justify-between rounded-xl px-3 py-2 text-base outline-none transition-colors duration-100 hover:bg-secondary focus:bg-secondary data-[highlighted]:bg-secondary data-[disabled]:pointer-events-none data-[disabled]:opacity-60 text-foreground group focus:outline-none focus:ring-0 ring-0 text-left',
      className
    )}
    {...props}
  >
    {children}
    <DropdownMenuPrimitive.ItemIndicator className="ml-auto">
      <Check className="h-5 w-5 text-foreground" />
    </DropdownMenuPrimitive.ItemIndicator>
  </DropdownMenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn(
      'px-3 py-1.5 text-base font-semibold text-muted-foreground',
      inset && 'pl-8',
      className
    )}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

export interface DropdownMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator> {
  isGuest?: boolean;
}

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  DropdownMenuSeparatorProps
>(({ className, isGuest: isGuestProp, ...props }, ref) => {
  let isGuest = isGuestProp;
  if (isGuest === undefined) {
    try {
      const { user, loading } = useAuth();
      isGuest = !loading && !user;
    } catch {
      isGuest = false;
    }
  }

  return (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn(
      'my-1.5 h-[1px] bg-neutral-200 border-0 shrink-0 block',
      isGuest ? 'dark:bg-[#404040]' : 'dark:bg-[#202020]',
      className
    )}
    {...props}
  />
  );
});
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn('ml-auto text-base tracking-widest opacity-60', className)}
      {...props}
    />
  );
};
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};
