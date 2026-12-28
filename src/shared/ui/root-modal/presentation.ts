import { useEffect, useState } from 'react';

const sheets = new Set([
  'relief/how', 'relief/session', 'trial-review', 'move/[id]', 'day/[day]', 'why',
  'first-step-time', 'sheet/[name]', 'youre-in',
]);

type Stack = {
  index?: number;
  routes: readonly { name: string; state?: Stack }[];
};

export function sheetDepth(stack: Stack): number | null {
  const top = stack.index ?? stack.routes.length - 1;
  let blocked = false;
  for (let i = top; i >= 0; i--) {
    const name = stack.routes[i].name;
    if (name === '(tabs)') return blocked ? top - i : null;
    if (sheets.has(name)) blocked = true;
  }
  if (blocked) return top;
  const child = stack.routes[top]?.state;
  return child ? sheetDepth(child) : null;
}

export function useRootPresentation(stack: Stack, navigating: boolean, dismiss: (count: number) => void) {
  const [{ attempt, shown }, set] = useState({ attempt: 0, shown: false });
  const depth = sheetDepth(stack);
  useEffect(() => {
    if (shown || navigating) return;
    if (depth != null) return dismiss(depth);
    const retry = setTimeout(() => {
      set(current => current.shown ? current : { attempt: current.attempt + 1, shown: false });
    }, 650 * 2 ** Math.min(attempt, 4));
    return () => clearTimeout(retry);
  }, [attempt, shown, depth, navigating, dismiss]);
  if (!shown && (navigating || depth != null)) return null;
  return {
    attempt,
    shown,
    onShow: () => set(current => current.attempt === attempt ? { attempt, shown: true } : current),
  };
}
