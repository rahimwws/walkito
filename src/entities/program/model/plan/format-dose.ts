import type { Translate } from '@/shared/lib/i18n';

import { planMeta } from './catalogue-meta';
import type { PlanDose } from './dose';

function amountOf(t: Translate, { sets, reps, holdSec }: PlanDose): string {
  if (reps != null) {
    const amount = holdSec == null
      ? t('exercises.dose.reps', { count: reps })
      : t('exercises.dose.holds', { count: reps, seconds: holdSec });
    return sets === 1 ? amount : t('exercises.dose.inSets', { sets: t('exercises.dose.sets', { count: sets }), amount });
  }
  if (holdSec == null) return t('exercises.dose.sets', { count: sets });
  if (sets > 1) return t('exercises.dose.setsHold', { sets, seconds: holdSec });
  return holdSec >= 60 && holdSec % 60 === 0
    ? t('exercises.dose.holdMinutes', { minutes: holdSec / 60 })
    : t('exercises.dose.hold', { seconds: holdSec });
}

export function formatExerciseDose(t: Translate, exerciseId: string, dose: PlanDose): string {
  const amount = amountOf(t, dose);
  if (!dose.perSide) return amount;
  const meta = planMeta(exerciseId);
  if (meta?.position === 'floor') return t('exercises.dose.eachSide', { dose: amount });
  const leg = meta?.chain === 'balance' || meta?.chain === 'hip';
  return t(leg ? 'exercises.dose.eachLeg' : 'exercises.dose.eachFoot', { dose: amount });
}
