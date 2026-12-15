import {
  FIRST_TEST_DAY,
  IN_SESSION_STOP_PAIN,
  WEEK_SHAPES,
  addDays,
  daysBetween,
  fromDateKey,
  weekStartOf,
  type DaysPerWeek,
} from '@/entities/program';
import { comparisonDate } from '@/shared/lib/plan-checks';

import { outcomeOf } from '../../model/outcome';
import { placeKey } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import { safetyFlagged, type V3Answers } from '../../model/steps';

function firstCheck(start: string, days: DaysPerWeek) {
  const due = addDays(start, FIRST_TEST_DAY - 1);
  const weekday = daysBetween(weekStartOf(due), due);
  const shape = WEEK_SHAPES[days];
  const delay = shape.findIndex((_, i) => shape[(weekday + i) % shape.length] !== 'rest');
  return fromDateKey(addDays(due, delay));
}

export function yourPlan(answers: V3Answers, start: string) {
  const { story, settings, wake, intake } = outcomeOf(answers, fromDateKey(start).getTime());
  const doctor = safetyFlagged(answers);
  const rest = doctor || (intake.morningPain != null && intake.morningPain >= IN_SESSION_STOP_PAIN) || answers.motionStopped === 'yes';
  const place = placeKey(answers);
  const days = settings.daysPerWeek;
  const missing = settings.equipmentMissing;
  const goal = V3_QUESTIONS.goals.options.find((option) => story.goals.includes(option.value));
  const duration = place && V3_QUESTIONS.duration.options.find((option) => option.value === intake.painDuration);

  return {
    goal,
    place,
    duration,
    wake,
    rhythm: days != null && settings.defaultMinutes != null,
    rest,
    today: doctor ? 'yourPlanCare.doctor'
      : rest ? 'yourPlanCare.rest'
      : missing == null ? 'yourPlanCare.seated'
      : missing.includes('ball') ? 'yourPlanCare.noBall'
      : 'yourPlanCare.ball',
    third: fromDateKey(addDays(start, 3)),
    check: rest || days == null ? null : firstCheck(start, days),
    review: comparisonDate(start),
  } as const;
}
