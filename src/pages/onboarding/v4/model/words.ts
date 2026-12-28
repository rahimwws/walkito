import type { SignInOutcome } from '@/features/sign-in';
import type { Key, Translate } from '@/shared/lib/i18n';
import { copy } from './copy';
import { answers, type Place, type Step } from './flow';
import { doseText, nearRace } from './load';
import { personOf } from './person';

const pubmed = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
const pmc = (id: number) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;
const shiftStudy = 'https://www.acefitness.org/getfit/studies/10kStudy2007.pdf';
const heelAdvice = 'https://www.dynamichealth.nhs.uk/help-and-advice/foot-or-ankle-pain/plantar-fasciitis/';
const sources: Partial<Record<Key, string>> = {
  'start.v_run_5.small': pmc(10588426),
  'start.v_run_10.small': pmc(10588426),
  'start.v_run_half.small': pmc(10588426),
  'start.v_run_new.small': pubmed(38724071),
  'start.v_football.small': pubmed(40843917),
  'start.v_football.0.small': pubmed(16476915),
  'start.v_tennis.small': pubmed(27071014),
  'start.v_basketball.small': pubmed(34972488),
  'start.v_basketball.0.small': pubmed(16476915),
  'start.v_gym_calves.small': pubmed(37015016),
  'start.v_gym_squat.small': pmc(4415844),
  'start.v_gym_steady.small': pmc(13090714),
  'start.v_shift_cafe.small': shiftStudy,
  'start.v_shift_hospital.small': shiftStudy,
  'start.v_shift_site.small': shiftStudy,
  'start.v_flat.small': pmc(10784881),
  'start.v_heel.small': pubmed(25145882),
  'start.v_heel.1.small': pubmed(25145882),
  'start.v_spot.small': heelAdvice,
  'start.v_sore_sport.small': heelAdvice,
  'start.v_shift_proof.small': pubmed(24172656),
  'start.v_morning.small': pubmed(12851352),
  'start.v_start.small': pubmed(28886865),
} satisfies Record<Extract<Key, `start.v_${string}.small`>, string>;

type Plain = Exclude<
  Extract<Key, `start.${string}`>,
  'start.plan.title' | 'start.week' | 'start.hold' | 'start.reps' | 'start.loader.wake' | 'start.loader.dose'
  | 'start.loader.foot' | 'start.dose.text' | 'start.dose.race' | `start.minutes.${string}`
>;
type Words = {
  title: Plain | 'start.plan.title' | 'start.minutes.title';
  text?: Plain | 'start.dose.text';
  small?: Plain;
  button?: Plain;
  variants?: readonly Partial<Words>[];
};

function variant(id: Step, place: Place, now: number) {
  const a = answers(place);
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
    case 'v_heel': {
      const fresh = a.long === 'weeks' || a.long === 'months';
      if (a.tried?.includes('stretching')) return fresh ? 0 : 3;
      if (a.tried?.includes('insoles')) return 1;
      return fresh ? -1 : 2;
    }
    case 'v_softer':
      if (a.job && a.job !== 'home') return 1;
      if (a.safety?.includes('numb') || a.safety?.includes('diabetes')) return 0;
      return a.where?.includes('heel') || a.where?.includes('arch') ? -1 : 0;
    case 'v_start':
      if (a.try_raises === 'few') return 0;
      if (a.try_raises === 'many') return a.came === 'gym' ? 2 : 1;
      return nearRace(personOf(place), now) ? 3 : -1;
    case 'v_toe':
      if (a.where?.includes('toes') || a.where?.includes('ball')) return a.try_toe === 'yes' ? 2 : 1;
      return a.try_toe === 'yes' ? 0 : -1;
    case 'plan':
      return a.name === 'skip' ? 0 : -1;
    default:
      return -1;
  }
}

export function words(id: keyof typeof copy, place: Place, t: Translate, name: string, now = Date.now()) {
  const base: Words = copy[id];
  const w = { ...base, ...base.variants?.[variant(id, place, now)] };
  return {
    title: w.title === 'start.plan.title' ? t(w.title, { name }) : t(w.title),
    text: w.text === 'start.dose.text' ? doseText(personOf(place), t, now) : w.text && t(w.text),
    small: w.small && t(w.small),
    source: w.small && sources[w.small],
    button: t(w.button ?? 'start.next'),
  };
}

export function label(t: Translate, id: Step, value: string) {
  return t(`start.${id}.${value}` as Plain);
}

export function signInStatus(t: Translate, outcome: SignInOutcome | null, email: string) {
  if (outcome !== 'signed-in') return null;
  const status = t('settings.account.signedIn');
  return email ? `${status} · ${email}` : status;
}
