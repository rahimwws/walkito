import type { Subscription, TrialWindow } from '@/entities/purchase';

type Tap = { key: string; trial: boolean; deliveredAt: number };
export type ReviewVisit = { openedAt: number; deliveredAt?: number };

export function trialReviewRoute(previous: string | undefined) {
  const seen = new Set([previous]);
  let tap: Tap | null = null;
  let openedAt: number | null = null;

  return {
    receive(next: Tap): boolean {
      if (seen.has(next.key)) return false;
      seen.add(next.key);
      if (tap != null && tap.deliveredAt > next.deliveredAt) return false;
      tap = next;
      return true;
    },
    background() {
      tap = null;
      openedAt = null;
    },
    foreground(now: number): ReviewVisit | null {
      openedAt ??= now;
      if (tap == null) return { openedAt };
      return tap.trial ? { openedAt: now, deliveredAt: tap.deliveredAt } : null;
    },
  };
}

export function matchesReview(trial: TrialWindow, held: Subscription | null): boolean {
  return (
    held?.kind === 'subscription' &&
    held.periodType === 'trial' &&
    held.willRenew &&
    !held.familyShared &&
    held.store !== 'other' &&
    held.productId === trial.productId &&
    held.expiresAt === trial.expiresAt
  );
}
