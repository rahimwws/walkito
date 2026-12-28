export type FreeSession = 'old' | 'ready' | 'used' | 'seated';

export type FreeRecord = {
  starts: number;
  completed: number[];
  finishedAt: number | null;
  seatedFrom: number | null;
};

export const fresh: FreeRecord = { starts: 0, completed: [], finishedAt: null, seatedFrom: null };

export function statusOf(record: FreeRecord | null): FreeSession {
  if (!record) return 'old';
  if (record.finishedAt != null) return 'used';
  return record.seatedFrom == null ? 'ready' : 'seated';
}

export function available(record: FreeRecord | null, now: number) {
  return record != null && record.finishedAt == null && (record.seatedFrom ?? 0) <= now;
}

export function begin(record: FreeRecord, now: number): FreeRecord {
  if (!available(record, now)) return record;
  const starts = record.starts + 1;
  return { ...record, starts, finishedAt: starts >= 3 ? now : null };
}

export function movement(record: FreeRecord, index: number, total: number, now: number): FreeRecord {
  if (!record.starts || index < 0 || index >= total || record.completed.includes(index)) return record;
  const completed = [...record.completed, index];
  const enough = completed.length * 3 >= total * 2;
  return { ...record, completed, finishedAt: record.finishedAt ?? (enough ? now : null) };
}

export function gentler(record: FreeRecord, now: number): FreeRecord {
  if (record.seatedFrom != null) return { ...record, finishedAt: record.finishedAt ?? now };
  return { ...fresh, seatedFrom: new Date(now).setHours(24, 0, 0, 0) };
}

export function playerAllowed(input: {
  held: boolean; programme: boolean; entitled: boolean; sample: boolean;
  looking: boolean; lapsed: boolean; dayOne?: boolean; everyone?: boolean; free?: boolean;
}) {
  if (input.held) return false;
  if (input.programme) return input.entitled || input.sample;
  if (input.looking) return !!(input.dayOne || input.everyone);
  return !input.lapsed || !!(input.free || input.everyone);
}
