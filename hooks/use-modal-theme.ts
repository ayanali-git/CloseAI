"use client";

import { useRef, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { isTemporaryChat, isTemporaryChatParam, subscribeToTemporaryChats } from "@/lib/temporary-chat";

export function useAccentEnabled() {
  const { user } = useAuth();
  const pathname = usePathname();
  const params = useSearchParams();
  const chatId = pathname?.match(/^\/c\/([^/]+)/)?.[1];
  const temporaryByCookie = useSyncExternalStore(
    subscribeToTemporaryChats,
    () => isTemporaryChat(chatId),
    () => Boolean(chatId)
  );
  const isTemporary = isTemporaryChatParam(params) || temporaryByCookie;
  const isPersonalized = params?.get("personalized") !== "false";

  return (
    Boolean(user) &&
    pathname !== "/gc" &&
    !pathname?.startsWith("/gc/") &&
    (!isTemporary || isPersonalized)
  );
}

export interface UseModalThemeOptions {
  isGuest?: boolean;
  open?: boolean;
}

export function useModalTheme(
  isGuestPropOrOptions?: boolean | UseModalThemeOptions,
  isOpenProp?: boolean
) {
  const isGuestProp =
    typeof isGuestPropOrOptions === "object"
      ? isGuestPropOrOptions?.isGuest
      : isGuestPropOrOptions;
  const open =
    typeof isGuestPropOrOptions === "object"
      ? isGuestPropOrOptions?.open
      : isOpenProp;

  const pathname = usePathname();
  const { user } = useAuth();

  // Route-aware determination:
  const isChatRoute = Boolean(
    pathname && (pathname === "/c" || pathname.startsWith("/c/"))
  );
  const isGuestRoute = Boolean(
    pathname && (pathname === "/gc" || pathname.startsWith("/gc/"))
  );

  let liveIsGuest: boolean;
  if (isChatRoute) {
    liveIsGuest = false;
  } else if (isGuestRoute) {
    liveIsGuest = true;
  } else if (isGuestProp !== undefined) {
    liveIsGuest = isGuestProp;
  } else {
    liveIsGuest = !user;
  }

  // Freeze the resolved theme while the modal is open
  const frozenRef = useRef<boolean | null>(null);

  if (open) {
    if (frozenRef.current === null) {
      frozenRef.current = liveIsGuest;
    }
  } else {
    frozenRef.current = null;
  }

  const isGuest = frozenRef.current !== null ? frozenRef.current : liveIsGuest;

  return {
    isGuest,
    modalBgClass: isGuest
      ? "bg-white dark:bg-[#303030] border border-border/80 dark:border-none"
      : "bg-white dark:bg-[#101010] border border-border/80 dark:border-none",
    ringOffsetClass: isGuest
      ? "dark:focus-visible:ring-offset-[#303030]"
      : "dark:focus-visible:ring-offset-[#101010]",
  };
}
