import type { ComponentType, ReactNode } from 'react';

import { shotik } from './analytics';

/**
 * Shotik's pieces that have to sit in the tree, through the wrapper like the
 * rest: the app layer never imports the SDK.
 *
 * Resolved once, when the root layout loads, which also starts Shotik (held
 * until the app is in front, see `shotik` in `analytics.ts`). Without a key,
 * or under the test runner, both are no-ops and render nothing of their own.
 */
const sdk = shotik();

const PassThrough: ComponentType<{ children?: ReactNode }> = ({ children }) => children;

/** Wraps the app once, at the root: taps, scrolls and in-screen steps. */
export const AnalyticsRoot: ComponentType<{ children?: ReactNode }> = sdk?.ShotikAnalyticsRoot ?? PassThrough;

/** Screens for Shotik, as route patterns. Called once, beside `screen`. */
export const useAnalyticsRouter: () => void = sdk?.useShotikExpoRouter ?? (() => {});

type ShotikRoot = typeof import('@shotik/react-native');
let rootSdk: ShotikRoot | null | undefined;

/**
 * The SDK's main entry (the flow kit, the preview link), required on first
 * use and never under the test runner, where React Native does not exist.
 * Only when Shotik itself started, so a build without a key loads none of it.
 */
export function shotikRoot(): ShotikRoot | null {
  if (rootSdk !== undefined) return rootSdk;
  rootSdk = null;
  if (sdk == null) return null;
  try {
    rootSdk = require('@shotik/react-native') as ShotikRoot;
  } catch {
    // No SDK: nothing to bind.
  }
  return rootSdk;
}

/**
 * Shotik's preview link (`<scheme>://shotik/preview?t=…`), rewritten to Home:
 * the SDK reads the link itself, and the router would otherwise show
 * "Unmatched Route". Any other path comes back as it came.
 */
export function analyticsLinkPath(path: string): string {
  return shotikRoot()?.shotikRedirectSystemPath({ path }) ?? path;
}
