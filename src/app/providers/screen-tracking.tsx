import { usePathname } from 'expo-router';
import { useEffect } from 'react';

import { screen, useAnalyticsRouter } from '@/shared/lib/analytics';

/**
 * A `$screen` event for every route the user lands on.
 *
 * The pathname, not the screen's title: titles are translated, and one screen
 * reported under three names is three screens in every chart. Dynamic segments
 * arrive filled in (`/day/12`), which is useful here — which day somebody
 * opened is the question. Shotik is told the route pattern instead.
 */
export function useScreenTracking(): void {
  // Shotik's own screens: route patterns from the navigation container.
  useAnalyticsRouter();
  const pathname = usePathname();
  useEffect(() => {
    screen(pathname);
  }, [pathname]);
}
