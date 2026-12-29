import React from 'react';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase-server';
import { SidebarProvider } from '@/components/chat/sidebar-context';
import { ChatFavicon } from '@/components/brand/chat-favicon';
import {
  SHARED_TITLE_WIDTH_CONFIG,
  estimateChatTitleWidth,
  getChatTitleWidthCookieName,
  isSafeChatId,
  parseChatTitleWidth,
} from '@/lib/chat-title-width';

export const metadata: Metadata = {
  title: 'CloseAI',
  icons: {
    icon: [
      { url: '/favicon-chat.ico', sizes: 'any' },
      { url: '/favicon-chat.svg', type: 'image/svg+xml' },
      { url: '/favicon-chat-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-chat-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon-chat.ico',
    apple: '/closeai-icon-white.png',
  },
};

export default async function SharedChatLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const userAgent = headers().get('user-agent') || '';
  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const cookieStore = cookies();
  const sidebarCookie = cookieStore.get('sidebar_open');
  const defaultOpen = isMobile
    ? false
    : sidebarCookie !== undefined
    ? sidebarCookie.value === 'true'
    : true;

  const rawChatId = params?.id;
  const chatId = rawChatId ? rawChatId.replace(/^[mr]_/, '') : '';
  let initialWidth: number | null = null;

  if (isSafeChatId(chatId)) {
    // 1. Reuse exact client-measured width cookie when functional cookies are enabled
    const widthCookie = cookieStore.get(
      getChatTitleWidthCookieName(chatId, SHARED_TITLE_WIDTH_CONFIG)
    );
    initialWidth = parseChatTitleWidth(
      widthCookie?.value,
      SHARED_TITLE_WIDTH_CONFIG
    );

    // 2. Otherwise compute a dynamic width from the shared chat title on the server
    if (!initialWidth) {
      try {
        const { data: chat } = await supabaseAdmin
          .from('chats')
          .select('title')
          .eq('id', chatId)
          .single();

        initialWidth = estimateChatTitleWidth(
          chat?.title,
          SHARED_TITLE_WIDTH_CONFIG
        );
      } catch {
        // Fall back to default width gracefully
      }
    }
  }

  const resolvedWidth = initialWidth ?? SHARED_TITLE_WIDTH_CONFIG.defaultWidth;

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <ChatFavicon />
      <style
        dangerouslySetInnerHTML={{
          __html: `:root { ${SHARED_TITLE_WIDTH_CONFIG.cssVar}: ${resolvedWidth}px; }`,
        }}
      />
      <div data-chat-page="true" className="chat-selection-theme selection:bg-secondary selection:text-foreground fixed inset-0 h-[100dvh] w-full overflow-hidden flex flex-col no-overscroll">
        {children}
      </div>
    </SidebarProvider>
  );
}
