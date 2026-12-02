import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useEffect, type ReactNode } from 'react';

import * as SystemUI from 'expo-system-ui';

import { faces, palette, v3Palette } from '@/shared/config';
import { useColorScheme, useHeldScheme } from '@/shared/lib/theme';

/**
 * Single source of truth for the native route background.
 *
 * The navigator paints every screen's container with the navigation theme's
 * `background`, so setting it here themes all nested navigators at once and
 * paints the container before JS content mounts — the surface behind a
 * tab-switch fade always matches the screen color, so there is no flash. This
 * is also why screens must not set their own `backgroundColor`.
 */
export function NavThemeProvider({ children }: { children: ReactNode }) {
  const dark = useColorScheme() === 'dark';
  const base = dark ? DarkTheme : DefaultTheme;
  const colors = dark ? palette.dark : palette.light;
  // A v3 page is up (the only screens that hold the appearance light): the
  // container behind it is its page colour, so nothing else shows through a
  // transition or an overscroll.
  const background = useHeldScheme() === 'light' ? v3Palette.page : colors.background;

  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background,
      card: background,
      text: colors.foreground,
    },
    // Navigator-rendered text (headers, back labels) uses the app's face too.
    // Every header is hidden today, so nothing draws from these. A theme font
    // has no size, so it cannot take out the tracking iOS adds to the system
    // face the way `fonts.*` does: give a header that appears its own
    // `fonts.*` style rather than relying on this.
    fonts: {
      regular: { ...faces.regular, fontWeight: '400' },
      medium: { ...faces.medium, fontWeight: '500' },
      bold: { ...faces.semibold, fontWeight: '600' },
      heavy: { ...faces.bold, fontWeight: '700' },
    },
  } as const;

  // Keep the native root view / window (behind the routes: launch, overscroll
  // bounce, transparent sheets) in sync with the theme too.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(background);
  }, [background]);

  return <ThemeProvider value={navTheme}>{children}</ThemeProvider>;
}
