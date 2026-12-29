import React from "react";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import {
  CHAT_TITLE_WIDTH_CSS_VAR,
  DEFAULT_CHAT_TITLE_WIDTH,
  estimateChatTitleWidth,
  getChatTitleWidthCookieName,
  isSafeChatId,
  parseChatTitleWidth,
} from "@/lib/chat-title-width";

export default async function ActiveChatLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const chatId = params?.id;
  let initialWidth: number | null = null;

  if (isSafeChatId(chatId)) {
    // 1. Reuse exact client-measured width cookie when functional cookies are enabled
    const cookieStore = cookies();
    const widthCookie = cookieStore.get(getChatTitleWidthCookieName(chatId));
    initialWidth = parseChatTitleWidth(widthCookie?.value);

    // 2. Otherwise compute a dynamic width from the authenticated user's chat title
    if (!initialWidth) {
      try {
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: chat } = await supabase
            .from("chats")
            .select("title")
            .eq("id", chatId)
            .eq("user_id", user.id)
            .maybeSingle();

          initialWidth = estimateChatTitleWidth(chat?.title);
        }
      } catch {
        // Fall back to default width gracefully
      }
    }
  }

  const resolvedWidth = initialWidth ?? DEFAULT_CHAT_TITLE_WIDTH;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `:root { ${CHAT_TITLE_WIDTH_CSS_VAR}: ${resolvedWidth}px; }`,
        }}
      />
      {children}
    </>
  );
}
