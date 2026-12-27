import { receiveWidgetPath } from '@/app/providers/widget-intent';
import { rewriteIncomingPath } from '@/pages/open';

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  if (receiveWidgetPath(path)) return initial ? '/' : null;
  return rewriteIncomingPath(path, initial);
}
