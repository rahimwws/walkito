import { useEffect, useState, type ReactNode } from 'react';

type Review = (resume: () => void) => ReactNode;
let pending: Review | null = null;
let expiry: ReturnType<typeof setTimeout> | undefined;

export function handOffResult(render: Review) {
  pending = render;
  clearTimeout(expiry);
  expiry = setTimeout(() => { pending = null; }, 60_000);
}

export function useResultReview(onboarding: boolean) {
  const [render, setRender] = useState<Review | null>(null);
  useEffect(() => {
    if (!onboarding || !pending) return;
    clearTimeout(expiry);
    const result = pending;
    pending = null;
    setRender(() => result);
  }, [onboarding]);
  return render;
}
