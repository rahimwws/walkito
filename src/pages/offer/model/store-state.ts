/** What the store has told the page (spec E1, E8). */
export type StoreStateV3 = 'loading' | 'ready' | 'unreachable' | 'empty';

/** After this long without an answer the view shows the unreachable look. */
export const STORE_PATIENCE_MS = 6000;

/**
 * `unreachable` is the last ask failing before any answer; `loading` is no
 * answer yet; `empty` an answer with no plan to sell. Anything else is ready,
 * which includes a row the store did not have (that card alone is greyed).
 */
export function storeStateOf({ loaded, unreachable, kinds }: { loaded: boolean; unreachable: boolean; kinds: number }): StoreStateV3 {
  if (!loaded) return unreachable ? 'unreachable' : 'loading';
  return kinds === 0 ? 'empty' : 'ready';
}
