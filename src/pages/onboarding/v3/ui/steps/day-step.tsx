import { idleRig, thumbsUpRig } from '@/shared/ui/mascot';
import { useT } from '@/shared/lib/i18n';

import { dayReply } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';
import { AskSingle, askOptions } from './ask-b';

/** Screen `day` (C12a): her usual day, for walkers. Separates the desk plan from the on-your-feet one. */
export function DayStep(props: V3StepProps) {
  const t = useT();
  return (
    <AskSingle
      props={props}
      pastel="butter"
      rig={idleRig}
      question={t('story.day.title')}
      options={askOptions('day', t, { sit8: 'couch', sit4: 'briefcase', feet: 'leg' })}
      reply={(value) => ({ rig: thumbsUpRig, state: 'happy', line: t(dayReply(value)) })}
    />
  );
}
