export function showFinishCare({ moves, early, preview }: { moves: number; early: boolean; preview: boolean }): boolean {
  return !early && !preview && moves > 0;
}

export function quickTimes(chosen: number): number[] {
  const start = chosen < 30 ? chosen : chosen >= 24 * 60 - 30 ? chosen - 60 : chosen - 30;
  return [start, start + 30, start + 60];
}

export function scheduledTomorrow(pendingAt: number | null, now: number): number | null {
  if (pendingAt == null) return null;
  const today = new Date(now);
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const after = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2);
  if (!(pendingAt >= tomorrow.getTime() && pendingAt < after.getTime())) return null;
  const date = new Date(pendingAt);
  return date.getHours() * 60 + date.getMinutes();
}

export type ReminderStatus = { permission: 'ask' | 'granted' | 'blocked'; pendingAt: number | null };

export function tomorrowMode(status: ReminderStatus | null, enabled: boolean, editing: boolean, now: number) {
  if (status == null) return 'checking';
  if (!enabled && !editing) return 'off';
  if (status.permission === 'blocked') return 'settings';
  if (editing) return 'choose';
  if (status.permission === 'granted' && scheduledTomorrow(status.pendingAt, now) != null) return 'scheduled';
  return 'choose';
}
