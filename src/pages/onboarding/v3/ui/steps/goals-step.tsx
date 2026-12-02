import { useRef } from 'react';
import { View, StyleSheet } from 'react-native';

import { leadGoal } from '@/entities/profile';
import { v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig, idleRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import type { V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';

import { goalReply } from '../../model/answers-b';
import { listOf } from '../../model/flow';
import type { V3StepProps } from '../step-props';
import { AskBody, BUTTON_REPLY_MS, askOptions } from './ask-b';

/**
 * Screen `goals` (C10): what she wants back, any number of the six, none
 * ticked at first. The button holds her place until one is: it is the empty
 * state's words, disabled. Her lead goal (the first in list order) is said
 * back in the mascot's reply for 700 ms, then the screen moves on; it comes
 * back on the plan card and under the paywall's headline. Never sent to
 * analytics.
 */
export function GoalsStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const stage = useRef<V3MascotStageHandle>(null);
  const replying = useRef(false);
  const selected = listOf(answer);
  const options = askOptions('goals', t, { mornings: 'sunrise', walk: 'leg', shift: 'briefcase', runs: 'runningShoe', shoes: 'sandal', evenings: 'moon' });

  const done = () => {
    if (replying.current || selected.length === 0) return;
    replying.current = true;
    stage.current?.react({ rig: heartRig, line: t(goalReply(leadGoal(selected))), ms: BUTTON_REPLY_MS }, () => {
      replying.current = false;
      next();
    });
  };

  return (
    <AskBody
      pastel="butter"
      rig={idleRig}
      line={t('v3.goals.ask')}
      stage={stage}
      footer={
        <V3Button
          label={selected.length === 0 ? t('v3.goals.ctaEmpty') : t('story.goals.cta')}
          onPress={done}
          disabled={selected.length === 0}
          loading={busy}
        />
      }>
      <View style={styles.options}>
        {options.map((option) => (
          <V3OptionCard
            key={option.value}
            label={option.label}
            emoji={option.emoji}
            multi
            selected={selected.includes(option.value)}
            onPress={() => {
              const chosen = toggleOption(selected, option.value, { multi: true });
              if (chosen != null) setAnswer(chosen);
            }}
          />
        ))}
      </View>
    </AskBody>
  );
}

const styles = StyleSheet.create({
  options: { gap: v3Space.md },
});
