import { runningRig, thumbsUpRig } from '@/shared/ui/mascot';
import { useT } from '@/shared/lib/i18n';

import { runnerReply } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';
import { AskSingle, askOptions } from './ask-b';

/** Screen `runner` (C12b): what kind of runner she is. Six or twelve weeks, and a gentler start for `new`. */
export function RunnerStep(props: V3StepProps) {
  const t = useT();
  return (
    <AskSingle
      props={props}
      pastel="butter"
      rig={runningRig}
      question={t('v3.runner.ask')}
      options={askOptions('runner', t, { new: 'seedling', casual: 'runningShoe', regular: 'personRunning', racing: 'bullseye', serious: 'fire' })}
      reply={(value) => ({ rig: thumbsUpRig, state: 'happy', line: t(runnerReply(value)) })}
    />
  );
}
