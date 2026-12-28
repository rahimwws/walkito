export type Discount = {
  pending?: 'price' | 'card' | 'push';
  deadline?: number;
  scheduled?: number;
  sentAt?: number;
  hidden?: boolean;
  declined?: boolean;
  asked?: boolean;
  permissionAt?: number;
  bought?: boolean;
  quiet?: boolean;
  price?: string;
  full?: string;
};

export function closesAt(start: number) {
  return new Date(start).setHours(45, 0, 0, 0);
}

export function reconcile(state: Discount, now: number): Discount {
  if (state.scheduled == null || state.scheduled > now) return state;
  return { ...state, sentAt: state.scheduled, scheduled: undefined, deadline: state.deadline ?? closesAt(state.scheduled) };
}

export function activate(state: Discount, now: number): Discount {
  const current = reconcile(state, now);
  return { ...current, scheduled: undefined, deadline: current.deadline ?? closesAt(now) };
}

export function permissionResult(state: Discount, allowed: boolean, now: number): Discount {
  const next = { ...state, permissionAt: undefined };
  return allowed ? next : activate(next, state.permissionAt ?? now);
}

export function valid(state: Discount, now: number) {
  return state.deadline != null && canOfferDiscount(state, now);
}

export function canOfferDiscount(state: Discount, now: number) {
  return !state.bought && !state.quiet && (state.deadline == null || now < state.deadline);
}

export function shouldNotify(state: Discount, input: {
  consent: boolean; eligible: boolean; paid: boolean; held: boolean; viewed: boolean;
}) {
  return input.viewed && input.consent && input.eligible && !input.paid && !input.held &&
    !state.bought && !state.quiet && state.sentAt == null && state.deadline == null && state.permissionAt == null;
}

export function sendAt(now: number) {
  const date = new Date(now + 60000);
  if (date.getHours() >= 22) date.setHours(33, 0, 0, 0);
  else if (date.getHours() < 9) date.setHours(9, 0, 0, 0);
  return date.getTime();
}

export type Reason = 'price' | 'subscription' | 'charge' | 'try' | 'other';
export type SellingStep = 'pay' | 'again' | 'plans' | 'sheet' | 'price' | 'month' | 'once' | 'dates' | 'keep' |
  'permission' | 'free' | 'felt' | 'early' | 'softer' | 'done' | 'next' | 'card' | 'push' | 'paid' | 'play';

export function afterSheet(reason: Reason, options: {
  free: boolean; kept: boolean; discount: boolean; lifetime: boolean; monthly: boolean; state: Discount; now: number;
}): SellingStep | null {
  switch (reason) {
    case 'price': {
      const { discount, state, now, monthly } = options;
      if (discount && !state.hidden && !state.declined && canOfferDiscount(state, now)) return 'price';
      return monthly ? 'month' : 'dates';
    }
    case 'subscription': return options.lifetime ? 'once' : null;
    case 'charge': return 'dates';
    case 'try': return options.free ? 'free' : null;
    case 'other': return options.kept || !options.free ? null : 'keep';
  }
}

export function afterFeedback(answer: 'hurt' | 'easy' | 'right' | 'hard' | 'time' | 'boring'): SellingStep | null {
  switch (answer) {
    case 'hurt': return 'softer';
    case 'time': return null;
    case 'boring': return 'next';
    default: return 'done';
  }
}
