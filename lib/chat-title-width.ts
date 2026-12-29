import { getCookiePreference } from "@/lib/user-preferences";

export interface ChatTitleWidthConfig {
  cookiePrefix: string;
  cssVar: string;
  widthStoragePrefix: string;
  titleStoragePrefix: string;
  maxWidth: number;
  minWidth: number;
  defaultWidth: number;
}

export const CHAT_TITLE_WIDTH_CONFIG: ChatTitleWidthConfig = {
  cookiePrefix: "ct_w_",
  cssVar: "--chat-title-w",
  widthStoragePrefix: "chat_title_w_",
  titleStoragePrefix: "chat_title_",
  // Header pill is max-w-[min(55vw,320px)] with px-4 (32px), gap-1 (4px), and w-5 chevron (20px).
  maxWidth: 264,
  minWidth: 16,
  defaultWidth: 180,
};

export const SHARED_TITLE_WIDTH_CONFIG: ChatTitleWidthConfig = {
  cookiePrefix: "st_w_",
  cssVar: "--shared-title-w",
  widthStoragePrefix: "shared_title_w_",
  titleStoragePrefix: "shared_title_",
  // Shared header pill matches /c/[id] (max-w-[min(55vw,320px)] with px-4 = 32px, no chevron).
  maxWidth: 288,
  minWidth: 16,
  defaultWidth: 180,
};

export const CHAT_TITLE_COOKIE_PREFIX = CHAT_TITLE_WIDTH_CONFIG.cookiePrefix;
export const CHAT_TITLE_WIDTH_CSS_VAR = CHAT_TITLE_WIDTH_CONFIG.cssVar;
export const DEFAULT_CHAT_TITLE_WIDTH = CHAT_TITLE_WIDTH_CONFIG.defaultWidth;
export const MIN_CHAT_TITLE_WIDTH = CHAT_TITLE_WIDTH_CONFIG.minWidth;
export const MAX_CHAT_TITLE_WIDTH = CHAT_TITLE_WIDTH_CONFIG.maxWidth;

const SAFE_CHAT_ID_RE = /^[a-zA-Z0-9_-]+$/;

export function isSafeChatId(chatId?: string | null): chatId is string {
  return Boolean(chatId && SAFE_CHAT_ID_RE.test(chatId));
}

export function clampChatTitleWidth(
  width: number,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
): number | null {
  if (!Number.isFinite(width) || width <= 0) return null;
  return Math.min(Math.max(config.minWidth, Math.ceil(width)), config.maxWidth);
}

export function parseChatTitleWidth(
  raw?: string | null,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  return clampChatTitleWidth(parseInt(raw, 10), config);
}

export function normalizeChatTitle(title?: string | null): string {
  if (!title) return "";
  return title
    .replace(/(\.\.\.|\u2026)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateChatTitleWidth(
  title?: string | null,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
): number | null {
  const clean = normalizeChatTitle(title);
  if (!clean) return null;
  let units = 0;
  for (const ch of clean) {
    if (" ilIj1.,:;'!|()[]".includes(ch)) units += 0.28;
    else if ("rtfj".includes(ch)) units += 0.36;
    else if ("mwMW".includes(ch)) units += 0.82;
    else if (ch >= "A" && ch <= "Z") units += 0.62;
    else if ((ch.codePointAt(0) ?? 0) > 0x2e80) units += 1.0;
    else units += 0.53;
  }
  return clampChatTitleWidth(Math.round(units * 16), config);
}

export function getChatTitleWidthCookieName(
  chatId: string,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
): string {
  return `${config.cookiePrefix}${chatId}`;
}

export function readStoredChatTitleWidth(
  chatId?: string | null,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
): number | null {
  if (typeof window === "undefined" || !isSafeChatId(chatId)) return null;
  try {
    const storedWidth = parseChatTitleWidth(
      localStorage.getItem(`${config.widthStoragePrefix}${chatId}`),
      config
    );
    if (storedWidth) return storedWidth;
    return estimateChatTitleWidth(
      localStorage.getItem(`${config.titleStoragePrefix}${chatId}`),
      config
    );
  } catch {
    return null;
  }
}

export function saveChatTitleWidth(
  chatId: string | undefined,
  width: number,
  title: string,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
) {
  if (typeof window === "undefined" || !isSafeChatId(chatId)) return;
  const clamped = clampChatTitleWidth(width, config);
  if (!clamped) return;
  document.documentElement.style.setProperty(config.cssVar, `${clamped}px`);
  try {
    localStorage.setItem(`${config.widthStoragePrefix}${chatId}`, String(clamped));
    localStorage.setItem(
      `${config.titleStoragePrefix}${chatId}`,
      normalizeChatTitle(title)
    );
  } catch {
    // Ignore storage errors
  }
  try {
    if (getCookiePreference("functional")) {
      document.cookie = `${getChatTitleWidthCookieName(chatId, config)}=${clamped}; path=/; max-age=31536000; SameSite=Lax`;
    }
  } catch {
    // Ignore cookie errors
  }
}

export function updateStoredChatTitle(
  chatId: string | undefined,
  title: string,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
) {
  if (typeof window === "undefined" || !isSafeChatId(chatId)) return;
  const clean = normalizeChatTitle(title);
  try {
    localStorage.removeItem(`${config.widthStoragePrefix}${chatId}`);
    if (clean) {
      localStorage.setItem(`${config.titleStoragePrefix}${chatId}`, clean);
    } else {
      localStorage.removeItem(`${config.titleStoragePrefix}${chatId}`);
    }
  } catch {
    // Ignore storage errors
  }
  try {
    const estimated = getCookiePreference("functional")
      ? estimateChatTitleWidth(clean, config)
      : null;
    if (estimated) {
      document.cookie = `${getChatTitleWidthCookieName(chatId, config)}=${estimated}; path=/; max-age=31536000; SameSite=Lax`;
    } else {
      document.cookie = `${getChatTitleWidthCookieName(chatId, config)}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    // Ignore cookie errors
  }
}

export function clearStoredChatTitleWidth(
  chatId?: string | null,
  config: ChatTitleWidthConfig = CHAT_TITLE_WIDTH_CONFIG
) {
  if (typeof window === "undefined" || !isSafeChatId(chatId)) return;
  try {
    localStorage.removeItem(`${config.widthStoragePrefix}${chatId}`);
    localStorage.removeItem(`${config.titleStoragePrefix}${chatId}`);
  } catch {
    // Ignore storage errors
  }
  try {
    document.cookie = `${getChatTitleWidthCookieName(chatId, config)}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}
