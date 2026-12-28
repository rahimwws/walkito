import { kv } from '@/shared/lib/storage';

export type SessionRecord = {
  recovery: boolean;
  startedAt: Date;
  endedAt: Date;
};

const LEDGER_KEY = 'health.sessions.written';
const pending = new Set<string>();

function written(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(kv.getString(LEDGER_KEY) ?? '[]');
    return new Set(Array.isArray(parsed) ? parsed.filter((key) => typeof key === 'string') : []);
  } catch {
    return new Set();
  }
}

export async function writeOnce(session: SessionRecord, save: () => Promise<boolean>): Promise<boolean> {
  const key = String(session.startedAt.getTime());
  if (pending.has(key) || written().has(key)) return false;
  pending.add(key);
  try {
    if (!(await save())) return false;
    kv.set(LEDGER_KEY, JSON.stringify([...written(), key]));
    return true;
  } catch {
    return false;
  } finally {
    pending.delete(key);
  }
}

export function resetHealthWrites(): void {
  kv.remove(LEDGER_KEY);
}
