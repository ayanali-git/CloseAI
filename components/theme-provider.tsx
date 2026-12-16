'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes/dist/types';
import { useAccentEnabled } from '@/hooks/use-modal-theme';
import { applyStoredAppearance, getAppearanceScript, PREFERENCE_EVENT } from '@/lib/user-preferences';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export function AppearancePreferences({ initialTemporaryChatIds }: { initialTemporaryChatIds: string[] }) {
  const accentEnabled = useAccentEnabled(initialTemporaryChatIds);
  // The parser runs this script before the app content. React handles subsequent changes.
  const [script] = React.useState(() => getAppearanceScript(accentEnabled));

  useIsomorphicLayoutEffect(() => {
    const syncAppearance = () => applyStoredAppearance(accentEnabled);
    syncAppearance();
    window.addEventListener(PREFERENCE_EVENT, syncAppearance);
    return () => window.removeEventListener(PREFERENCE_EVENT, syncAppearance);
  }, [accentEnabled]);

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
