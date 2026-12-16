import './globals.css';
import { RootPageContent } from './not-found';
import 'katex/dist/katex.min.css';
import 'goey-toast/styles.css';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { authCookieOptions } from '@/lib/auth-cookie';
import { TEMPORARY_CHATS_COOKIE, parseTemporaryChatIds } from '@/lib/temporary-chat';
import { ToasterProvider } from '@/components/ui/toaster';
import { AuthProvider } from '@/components/auth-provider';
import { SubscriptionProvider } from '@/components/subscription-provider';
import { AppearancePreferences, ThemeProvider } from '@/components/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SettingsHost } from '@/components/modals/settings/settings-modal';

export const metadata: Metadata = {
  title: 'CloseAI | Research & More',
  description: 'AI assistant for research, coding, writing, and creating.',
  keywords: 'AI assistant, artificial intelligence, chat, productivity, generative AI',
  authors: [{ name: 'CloseAI' }],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/closeai-new-app-icon.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'CloseAI',
    description: 'AI assistant for research, coding, writing, and creating.',
    url: 'https://trycloseai.vercel.app',
    siteName: 'CloseAI',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CloseAI',
    description: 'AI assistant for research, coding, writing, and creating.',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();

  let initialUser = null;
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookieOptions: authCookieOptions,
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
        },
      }
    );
    const { data: { user } } = await supabase.auth.getUser();
    initialUser = user;
  } catch (e) {
    initialUser = null;
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={150}>
            <AuthProvider initialUser={initialUser}>
              <AppearancePreferences
                initialTemporaryChatIds={parseTemporaryChatIds(cookieStore.get(TEMPORARY_CHATS_COOKIE)?.value)}
              />
              <SubscriptionProvider>
                <RootPageContent>{children}</RootPageContent>
                <SettingsHost />
                <ToasterProvider />
              </SubscriptionProvider>
            </AuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
