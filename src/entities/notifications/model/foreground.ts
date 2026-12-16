import type { AppSource } from '@/shared/lib/analytics';

/** How long after coming forward a tap or a link still counts as what brought
 * her. The system hands the app its tap or its URL around the same moment as
 * `active`, in either order. */
const WINDOW_MS = 5_000;

/** The widget opens the app on its root (`Linking.createURL('/')`); anything
 * with a path is a link. */
export function sourceOfUrl(url: string): 'widget' | 'deeplink' {
  const rest = url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[?#]/)[0];
  return rest === '' || rest === '/' ? 'widget' : 'deeplink';
}

/** What brought the app forward, from when a tap and a link last arrived. A
 * notification outranks a link, and a link anything else. */
export function foregroundSource(at: number, tapAt: number | null, link: { at: number; url: string } | null): AppSource {
  if (tapAt != null && tapAt >= at - WINDOW_MS) return 'notification';
  if (link != null && link.at >= at - WINDOW_MS) return sourceOfUrl(link.url);
  return 'icon';
}
