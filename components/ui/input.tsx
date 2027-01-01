"use client";

import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

const NON_SCROLL_FADE_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'range',
  'file',
  'hidden',
  'color',
  'button',
  'submit',
  'reset',
  'image',
]);

export function getInputScrollMaskClass(state: {
  isOverflowing: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
}) {
  return cn(
    state.isOverflowing && 'scroll-fade-x',
    state.canScrollLeft && 'scroll-fade-left',
    state.canScrollRight && 'scroll-fade-right'
  );
}

export function useInputScrollMask<T extends HTMLElement = HTMLInputElement>(
  externalRef?: React.RefObject<T>,
  deps: React.DependencyList = []
) {
  const internalRef = useRef<T>(null);
  const ref = externalRef ?? internalRef;
  const [scrollState, setScrollState] = useState({
    isOverflowing: false,
    canScrollLeft: false,
    canScrollRight: false,
  });

  const updateScrollMask = useCallback(() => {
    const el = ref.current;
    const overflow = el ? el.scrollWidth - el.clientWidth : 0;
    const scrollLeft = el ? Math.abs(el.scrollLeft) : 0;
    const isOverflowing = overflow > 1;
    const canScrollLeft = isOverflowing && scrollLeft > 1;
    const canScrollRight = isOverflowing && overflow - scrollLeft > 1;
    setScrollState((prev) =>
      prev.isOverflowing === isOverflowing &&
      prev.canScrollLeft === canScrollLeft &&
      prev.canScrollRight === canScrollRight
        ? prev
        : { isOverflowing, canScrollLeft, canScrollRight }
    );
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frameId: number | null = null;
    const scheduleUpdate = () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        frameId = null;
        updateScrollMask();
      });
    };

    updateScrollMask();
    scheduleUpdate();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null;
    observer?.observe(el);

    const events = ['scroll', 'keyup', 'keydown', 'select', 'pointerup', 'focus', 'blur'] as const;
    events.forEach((eventName) => {
      el.addEventListener(eventName, scheduleUpdate, { passive: true });
    });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      observer?.disconnect();
      events.forEach((eventName) => {
        el.removeEventListener(eventName, scheduleUpdate);
      });
      window.removeEventListener('resize', scheduleUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, updateScrollMask, ...deps]);

  return {
    ref,
    ...scrollState,
    scrollMaskClass: getInputScrollMaskClass(scrollState),
    updateScrollMask,
  };
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, onScroll, onChange, value, defaultValue, disabled, ...props }, ref) => {
    const innerRef = useRef<HTMLInputElement>(null);
    const shouldScrollFade = !type || !NON_SCROLL_FADE_INPUT_TYPES.has(type.toLowerCase());
    const { scrollMaskClass, updateScrollMask } = useInputScrollMask(
      innerRef,
      [value, defaultValue, type, shouldScrollFade]
    );

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        (innerRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
        }
      },
      [ref]
    );

    if (!shouldScrollFade) {
      return (
        <input
          type={type}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onScroll={onScroll}
          onChange={onChange}
          className={cn(
            'flex h-10 w-full rounded-full border border-input bg-secondary px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-base file:font-medium file:text-foreground placeholder:text-foreground focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60 transition-colors',
            className
          )}
          ref={setRefs}
          {...props}
        />
      );
    }

    return (
      <div
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !disabled) {
            e.preventDefault();
            innerRef.current?.focus();
          }
        }}
        className={cn(
          'flex h-10 w-full items-center rounded-full border border-input bg-secondary px-3 text-base ring-offset-background transition-colors cursor-text',
          disabled && 'cursor-not-allowed opacity-60',
          className
        )}
      >
        <input
          type={type}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          className={cn(
            'h-full w-full min-w-0 bg-transparent py-2 text-inherit border-0 outline-none placeholder:text-foreground focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed',
            scrollMaskClass
          )}
          ref={setRefs}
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
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };
