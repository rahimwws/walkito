import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { Appearance, DevSettings, useColorScheme as useSystemColorScheme } from 'react-native';

import {
  THEME_PREFERENCE_KEY,
  bootScheme,
  followsLive,
  readThemePreference,
  type ThemePreference,
} from '@/shared/lib/appearance';
import { kv } from '@/shared/lib/storage';

export type { ThemePreference };

export const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

let preference: ThemePreference = readThemePreference();
const listeners = new Set<() => void>();

/**
 * Pushes the choice down to the native appearance rather than only into React
 * state.
 *
 * This is the whole reason the override works everywhere: `useColorScheme()`
 * keeps reporting the effective scheme without any call site knowing a
 * preference exists, and native views follow too. On iOS that includes every
 * token: they are `DynamicColorIOS` colours resolved against the window's
 * trait collection, which this sets. Liquid glass and the SwiftUI host in
 * `AnimatedNumber` are drawn by the system and read the same traits.
 *
 * `'unspecified'` hands control back to the OS — React Native resolves it by
 * reading the device's actual scheme, so it is a genuine reset rather than a
 * third appearance.
 *
 * Guarded because `react-native-web` ships no `setColorScheme`, and this runs
 * at module scope: calling it unconditionally crashes the web build during
 * static rendering.
 */
function applyNative(next: ThemePreference) {
  if (typeof Appearance.setColorScheme !== 'function') return;
  Appearance.setColorScheme(next === 'system' ? 'unspecified' : next);
}

// Applied at module scope so the appearance is already correct on the very
// first render. Safe to do synchronously: MMKV is memory-mapped, which is what
// lets the stored value be read before the tree mounts instead of flashing the
// wrong theme for a frame.
applyNative(preference);

/**
 * Android only: the tokens were resolved at boot (`bootScheme`), so a choice
 * that changes the scheme restarts the JS. A short wait first, for
 * `AppCompatDelegate` to apply the night mode the next boot reads back.
 */
function restartForScheme(next: ThemePreference) {
  if (followsLive || next === bootScheme) return;
  setTimeout(() => {
    if (next === 'system' && Appearance.getColorScheme() === bootScheme) return;
    if (__DEV__) {
      DevSettings.reload();
      return;
    }
    // Lazy: expo-updates is native and the scheme rarely changes.
    const Updates = require('expo-updates') as typeof import('expo-updates');
    void Updates.reloadAsync().catch(() => {});
  }, 300);
}

export function getThemePreference(): ThemePreference {
  return preference;
}

export function setThemePreference(next: ThemePreference): void {
  if (next === preference) return;
  preference = next;
  kv.set(THEME_PREFERENCE_KEY, next);
  if (heldScheme() == null) applyNative(next);
  listeners.forEach((listener) => listener());
  restartForScheme(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Screens drawn in a fixed look hold the appearance while they are up,
 * natives included (the keyboard, pickers, glass, the status bar), and hand
 * it back to the stored choice when the last of them goes: dark for the
 * classic onboarding and paywall, as 1.0.x drew them when the app was dark
 * only; light for the v3 onboarding and paywall, which are light only.
 * Counted, and released a moment late, so one such screen replacing another
 * never flashes the app's own appearance between them. Somebody is in one arm
 * or the other, so the two never meet outside development; if they do, the
 * newest hold is the one that shows. iOS only: Android resolves its colours
 * at boot and would restart.
 */
type HeldScheme = 'dark' | 'light';
const held: HeldScheme[] = [];
const RELEASE_MS = 400;
/** What the app rendered in when the first hold was taken: the launch splash
 * keeps to it under a held light (`useSplashScheme`). Read then, because once
 * a hold has set the native appearance React Native reports the hold. */
let underHold: 'light' | 'dark' = 'light';

function heldScheme(): HeldScheme | null {
  return held.length > 0 ? held[held.length - 1] : null;
}

function hold(scheme: HeldScheme): () => void {
  if (!followsLive) return () => {};
  const before = heldScheme();
  if (before == null) underHold = preference !== 'system' ? preference : Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  held.push(scheme);
  if (before !== scheme) {
    applyNative(scheme);
    listeners.forEach((listener) => listener());
  }
  return () => {
    setTimeout(() => {
      const was = heldScheme();
      const at = held.indexOf(scheme);
      if (at >= 0) held.splice(at, 1);
      const now = heldScheme();
      if (now === was) return;
      applyNative(now ?? preference);
      listeners.forEach((listener) => listener());
    }, RELEASE_MS);
  };
}

/**
 * Holds the appearance in `scheme` while the calling screen is mounted. A
 * page that is drawn in either look by arm (the paywall) calls this; a page
 * that is always one look calls `useHoldDark` or `useHoldLight`.
 *
 * Dark is taken after the first paint, as it always was. Light is taken
 * before it: a v3 page on a phone set to dark would otherwise show the dark
 * navigation container, keyboard and status bar for a frame.
 */
export function useHoldAppearance(scheme: 'dark' | 'light'): void {
  useEffect(() => (scheme === 'dark' ? hold('dark') : undefined), [scheme]);
  useLayoutEffect(() => (scheme === 'light' ? hold('light') : undefined), [scheme]);
}

/** Holds the appearance dark while the calling screen is mounted. */
export function useHoldDark(): void {
  useHoldAppearance('dark');
}

/** Holds the appearance light while the calling screen is mounted (v3). */
export function useHoldLight(): void {
  useHoldAppearance('light');
}

/** The appearance a fixed-look screen is holding, or null when the app is in
 * its own. The navigation theme paints the v3 page colour under a held light. */
export function useHeldScheme(): 'dark' | 'light' | null {
  return useSyncExternalStore(subscribe, heldScheme, heldScheme);
}

/** The stored choice, 'system' included. To render, use `useColorScheme()`
 * below, which resolves it against the device. */
export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, getThemePreference, getThemePreference);
}

/**
 * The scheme to render in. **Import this instead of react-native's
 * `useColorScheme`** anywhere in the app.
 *
 * React Native's hook alone is not enough here. `Appearance.setColorScheme()`
 * updates the module's snapshot but never emits a `change` event — that event
 * is only fired by the native `appearanceChanged` listener. Since RN's
 * `useColorScheme` is a `useSyncExternalStore` over exactly that emitter,
 * flipping the preference would repaint native views (every token, glass, the
 * SwiftUI number host) while every JS-picked colour stayed put until some
 * unrelated render happened to come along.
 *
 * Subscribing to the preference store as well closes that gap: our own
 * listeners fire on every change, and the system hook still covers the user
 * changing appearance in iOS Settings while 'system' is selected.
 *
 * On Android it answers the boot scheme until the JS restarts, so what is
 * picked here always matches the tokens resolved at boot.
 *
 * Returns a narrowed scheme, so callers don't have to handle null or
 * 'unspecified'.
 */
export function useColorScheme(): 'light' | 'dark' {
  // Both are subscribed to unconditionally: a hook behind a branch would break
  // the rules of hooks the first time the platform answer differed.
  const current = useThemePreference();
  const system = useSystemColorScheme();
  const holding = useSyncExternalStore(subscribe, heldScheme, heldScheme);

  if (!followsLive) return bootScheme;
  if (holding != null) return holding;
  if (current !== 'system') return current;
  return system === 'dark' ? 'dark' : 'light';
}

/**
 * The scheme the launch splash's JS cover is drawn in.
 *
 * A held dark is followed, as it always was: the cover turns black as the
 * classic onboarding mounts under it. A held light is not: the cover keeps
 * the colour the native splash had and fades onto the light v3 page, instead
 * of flipping from black to white first on a phone set to dark.
 */
export function useSplashScheme(): 'light' | 'dark' {
  const scheme = useColorScheme();
  const holding = useSyncExternalStore(subscribe, heldScheme, heldScheme);
  return holding === 'light' ? underHold : scheme;
}
