/**
 * What the notification screen says on the screen after it: the answer to the
 * system's question, as a small toast (spec C20). Pure, and tested.
 *
 * The notification screen files it as it leaves; the next screen takes it
 * once, when it arrives. Nothing is kept past that, and a screen reached any
 * other way (back, a development link) has none.
 */
export type NotifyToast = 'granted' | 'declined';

let pending: NotifyToast | null = null;

export function queueNotifyToast(toast: NotifyToast): void {
  pending = toast;
}

/** The toast waiting, and gone once taken. */
export function takeNotifyToast(): NotifyToast | null {
  const toast = pending;
  pending = null;
  return toast;
}

/** How long the toast stays on screen. */
export const NOTIFY_TOAST_MS = 1600;
