export type WidgetIntent = 'fine' | 'hurts' | 'open';

let waiting: WidgetIntent | null = null;
let listener: ((intent: WidgetIntent) => void) | null = null;

export function receiveWidgetPath(path: string): boolean {
  try {
    const url = new URL(path, 'walkito:///');
    if (!/^walkito(\.[a-z]+)?:$/.test(url.protocol) || url.host || (url.pathname && url.pathname !== '/')) return false;
    const checkin = url.searchParams.get('checkin');
    if (url.searchParams.has('open') || (checkin !== 'fine' && checkin !== 'hurts' && checkin !== 'open')) return false;
    if (listener == null) waiting = checkin;
    else listener(checkin);
    return true;
  } catch {
    return false;
  }
}

export function onWidgetIntent(receive: (intent: WidgetIntent) => void) {
  listener = receive;
  if (waiting != null) {
    const intent = waiting;
    waiting = null;
    receive(intent);
  }
  return () => {
    listener = null;
  };
}
