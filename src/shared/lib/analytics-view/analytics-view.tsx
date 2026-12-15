import { ShotikAnalyticsRoot, useShotikExpoRouter } from '@shotik/react-native/analytics';
import type { ReactNode } from 'react';

/**
 * The render-tree half of `@/shared/lib/analytics`, kept in its own slice:
 * it imports React Native, and `@/shared/lib/analytics` is loaded under bun by
 * the stores that call `track`.
 *
 * Shotik is started and held by the wrapper; these only let it see where taps
 * land and which route is up. Nothing here sends anything before the wrapper's
 * gate opens, and taps carry no labels (see `shared/lib/analytics/shotik.ts`).
 */

/** Wraps the whole tree once, in the root layout. A plain `flex: 1` view. */
export function AnalyticsRoot({ children }: { children: ReactNode }) {
  return <ShotikAnalyticsRoot>{children}</ShotikAnalyticsRoot>;
}

/** Route changes for Shotik, as route patterns (`day/[id]`), never params. */
export function useRouteAnalytics(): void {
  useShotikExpoRouter();
}
