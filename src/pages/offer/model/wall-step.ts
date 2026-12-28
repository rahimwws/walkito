import { useCallback, useState } from 'react';

import { completionOwed, discount, oweCompletion, seen, take, updateDiscount, valid, type SellingStep } from '@/entities/offer';

const interruptible = new Set<SellingStep>([
  'pay', 'again', 'plans', 'keep', 'permission', 'sheet', 'price', 'month', 'once', 'dates', 'card', 'push',
]);

export function canOpenFree(step: SellingStep | null, submitting: boolean) {
  return !submitting && (step === null || interruptible.has(step));
}

export function pendingPrice() {
  const state = discount();
  if (state.pending && (state.deadline == null || valid(state, Date.now()))) return state.pending;
  if (completionOwed()) return 'done';
  return seen('intro') ? null : 'pay';
}

export function useWallStep() {
  const [step, setStep] = useState<SellingStep | null>(null);
  const move = useCallback((target: SellingStep | null) => {
    const leftCheckout = (step === 'pay' || step === 'plans') && target !== 'plans' && target !== 'pay';
    if (leftCheckout || target === 'free') take('intro');
    if (step === 'done' && target !== 'done') {
      take('done');
      oweCompletion(false);
    }
    if (target === 'price' || target === 'card' || target === 'push') updateDiscount({ pending: target });
    else if (step === 'price' || step === 'card' || step === 'push' || (target === 'free' && discount().pending)) {
      updateDiscount({ pending: undefined });
    }
    setStep(target);
  }, [step]);
  return { step, move };
}
