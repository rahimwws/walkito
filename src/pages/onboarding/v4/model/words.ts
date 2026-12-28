import type { Key, Translate } from '@/shared/lib/i18n';
import { copy } from './copy';
import { footBalance, type Answers, type Step } from './flow';

type Plain = Exclude<
  Extract<Key, `start.${string}`>,
  'start.plan.title' | 'start.week' | 'start.hold' | 'start.reps' | 'start.loader.wake' | 'start.loader.dose'
>;
type Words = {
  title: Plain | 'start.plan.title';
  text?: Plain;
  small?: Plain;
  button?: Plain;
  variants?: readonly Partial<Words>[];
};

function variant(id: Step, a: Answers) {
  switch (id) {
    case 'v_run_5':
      return a.run_goal === 'fun' ? 0 : -1;
    case 'v_football':
    case 'v_basketball':
      return a.sprain === 'once' || a.sprain === 'often' ? 0 : -1;
    case 'v_shift_cafe':
    case 'v_shift_hospital':
    case 'v_shift_site':
      return a.shift_hours === 'h5' ? 0 : a.shift_hours === 'h12' ? 1 : -1;
    case 'safety':
      return a.first_pain === 'high' ? 0 : -1;
    case 'v_heel':
      return a.tried?.includes('stretching') ? 0 : a.tried?.includes('insoles') ? 1 : -1;
    case 'v_softer':
      return a.safety?.includes('numb') || a.safety?.includes('diabetes') ? 0 : -1;
    case 'v_start':
      return a.try_raises === 'few' ? 0 : a.try_raises === 'many' ? 1 : -1;
    case 'v_toe':
      return a.try_toe === 'yes' ? 0 : -1;
    case 'plan':
      return a.name === 'skip' ? 0 : -1;
    default:
      return -1;
  }
}

export function words(id: keyof typeof copy, a: Answers, t: Translate, name: string) {
  const base: Words = copy[id];
  const w = { ...base, ...base.variants?.[variant(id, a)] };
  return {
    title: w.title === 'start.plan.title' ? t(w.title, { name }) : t(w.title),
    text: w.text && t(w.text),
    small: w.small && t(w.small),
    button: t(w.button ?? 'start.next'),
  };
}

export function label(t: Translate, id: Step, value: string, a: Answers = {}) {
  if (id === 'minutes' && (value === 'm5' || value === 'm10')) {
    if (a.where?.length) return t(`start.minutes.pain.${value}`);
    if (footBalance(a)) return t(`start.minutes.foot.${value}`);
  }
  return t(`start.${id}.${value}` as Plain);
}
