import { kv } from '@/shared/lib/storage';

import type { WidgetEntry } from '../model/programme';
import type { DailyWidgetProps, WidgetProps } from '../ui/daily-widget';

/**
 * What the Android widget last showed, kept where the widget's headless task
 * can read it: the launcher asks for a render at times the app is not running,
 * and it can only draw what the app left behind.
 */
const KEY = 'widget/android-props';

export function savedWidgetProps(now = Date.now()): WidgetProps | null {
  const raw = kv.getString(KEY);
  if (raw == null) return null;
  try {
    const saved = JSON.parse(raw) as DailyWidgetProps | { at: number; props: WidgetProps }[];
    if (!Array.isArray(saved)) return saved;
    return saved.filter(entry => entry.at <= now).at(-1)?.props ?? null;
  } catch {
    return null;
  }
}

export function saveWidgetProps(props: DailyWidgetProps | WidgetEntry[] | null): void {
  if (props == null) kv.remove(KEY);
  else kv.set(KEY, JSON.stringify(Array.isArray(props) ? props.map(entry => ({ at: entry.date.getTime(), props: entry.props })) : props));
}
