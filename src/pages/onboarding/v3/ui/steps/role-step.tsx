import { idleRig, thumbsUpRig } from '@/shared/ui/mascot';
import { useT } from '@/shared/lib/i18n';

import { roleReply } from '../../model/answers-b';
import type { V3StepProps } from '../step-props';
import { AskSingle, askOptions } from './ask-b';

/** Screen `role` (C11): what keeps her on her feet. Chooses the plan's kind and the next question. */
export function RoleStep(props: V3StepProps) {
  const t = useT();
  return (
    <AskSingle
      props={props}
      pastel="butter"
      rig={idleRig}
      question={t('v3.role.ask')}
      options={askOptions('role', t)}
      reply={(value) => ({ rig: thumbsUpRig, state: 'happy', line: t(roleReply(value)) })}
    />
  );
}
