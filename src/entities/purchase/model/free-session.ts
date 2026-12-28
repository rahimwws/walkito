export type FreeSession = 'old' | 'ready' | 'used' | 'seated';
export const freeSession = (): FreeSession => 'old';
export const useFreeSession = freeSession;
export const freeFinishedAt = (): number | null => null;
export const freeAvailable = () => false;
export const useFreeAvailable = freeAvailable;
export function requestFreeSession() {}
