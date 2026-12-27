import type { Translate } from '@/shared/lib/i18n';

export function formatProtocolDuration(t: Translate, seconds: number): string {
  seconds = Math.round(seconds);
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  if (minutes === 0) return t('quick.seconds', { count: seconds });
  if (remainder === 0) return t('quick.minutes', { count: minutes });
  return t('quick.minutesSeconds', { minutes, seconds: remainder });
}
