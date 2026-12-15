export function tapQueue<T>(previous: string | undefined, report: (id: string, value: T) => void) {
  const seen = new Set(previous == null ? [] : [previous]);
  const waiting = new Map<string, T>();

  function foreground() {
    for (const [id, value] of waiting) {
      report(id, value);
      waiting.delete(id);
      seen.add(id);
    }
  }

  return {
    receive(id: string, value: T, background: boolean) {
      if (seen.has(id)) return;
      waiting.set(id, value);
      if (!background) foreground();
    },
    foreground,
  };
}
