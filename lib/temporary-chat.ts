/**
 * Helper utility for managing Temporary Chats in CloseAI.
 * Uses consistent cookie logic matching the CloseAI project (like archived_chats).
 * No local or session storage.
 */

export const TEMPORARY_CHATS_COOKIE = "temporary_chats";
const TEMPORARY_CHATS_CHANGED = "closeai-temporary-chats-changed";

export function subscribeToTemporaryChats(onChange: () => void) {
  window.addEventListener(TEMPORARY_CHATS_CHANGED, onChange);
  return () => window.removeEventListener(TEMPORARY_CHATS_CHANGED, onChange);
}

export function parseTemporaryChatIds(value = ""): string[] {
  return value.split(",").map((id) => id.trim()).filter(Boolean);
}

export function getTemporaryChatIds(): Set<string> {
  if (typeof document === "undefined") return new Set();
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; *)${TEMPORARY_CHATS_COOKIE}=([^;]*)`));
    return new Set(parseTemporaryChatIds(decodeURIComponent(match?.[1] ?? "")));
  } catch {
    return new Set();
  }
}

/**
 * Checks if a specific chat ID is marked as temporary in cookies.
 */
export function isTemporaryChat(chatId: string | null | undefined): boolean {
  if (!chatId) return false;
  return getTemporaryChatIds().has(chatId);
}

function saveTemporaryChatIds(ids: Set<string>) {
  const cookieValue = Array.from(ids).join(",");
  document.cookie = `${TEMPORARY_CHATS_COOKIE}=${encodeURIComponent(
    cookieValue
  )}; path=/; max-age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event(TEMPORARY_CHATS_CHANGED));
}

export function addTemporaryChat(chatId: string): void {
  if (!chatId || typeof document === "undefined") return;
  const ids = getTemporaryChatIds();
  if (ids.has(chatId)) return;
  ids.add(chatId);
  saveTemporaryChatIds(ids);
}

/**
 * Removes a chat ID from temporary_chats cookie (e.g. when saving to history).
 */
export function removeTemporaryChat(chatId: string): void {
  if (!chatId || typeof document === "undefined") return;
  const ids = getTemporaryChatIds();
  if (ids.delete(chatId)) saveTemporaryChatIds(ids);
}

/**
 * Checks if the current search parameters indicate temporary chat mode (?tc=true or ?temporary-chat=true).
 */
export function isTemporaryChatParam(
  searchParams: { get: (key: string) => string | null } | null | undefined
): boolean {
  if (!searchParams) return false;
  const tc = searchParams.get("tc");
  if (tc === "true" || tc === "1") return true;
  const tempChat = searchParams.get("temporary-chat");
  if (tempChat === "true" || tempChat === "1") return true;
  return false;
}
