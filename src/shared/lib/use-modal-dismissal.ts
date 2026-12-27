import { useRef, useState } from 'react';

export function useModalDismissal() {
  const [closing, setClosing] = useState(false);
  const afterDismiss = useRef<(() => void) | null>(null);

  const close = (next: () => void) => {
    if (process.env.EXPO_OS !== 'ios') return next();
    afterDismiss.current = next;
    setClosing(true);
  };

  const onDismiss = () => {
    const next = afterDismiss.current;
    afterDismiss.current = null;
    setClosing(false);
    next?.();
  };

  return { closing, close, onDismiss };
}
