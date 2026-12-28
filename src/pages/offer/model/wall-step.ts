import { useCallback, useState } from 'react';

import { completionOwed, discount, oweCompletion, seen, take, updateDiscount, valid, type SellingStep } from '@/entities/offer';

export function pendingPrice() {
  const state = discount();
  if (state.pending && (state.deadline == null || valid(state, Date.now()))) return state.pending;
  if (completionOwed()) return 'done';
  return seen('intro') ? null : 'pay';
}

export function useWallStep() {
  const [step, setStep] = useState<SellingStep | null>(null);
  const move = useCallback((target: SellingStep | null) => {
    if ((step === 'pay' || step === 'plans') && target !== 'plans' && target !== 'pay') take('intro');
    if (step === 'done' && target !== 'done') {
      take('done');
      oweCompletion(false);
    }
    if (target === 'price' || target === 'card' || target === 'push') updateDiscount({ pending: target });
    else if (step === 'price' || step === 'card' || step === 'push') updateDiscount({ pending: undefined });
    setStep(target);
  }, [step]);
  return { step, move };
}
