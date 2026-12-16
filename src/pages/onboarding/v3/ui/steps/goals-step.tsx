import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { leadGoal } from '@/entities/profile';
import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { heartRig, idleRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import type { V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import type { V3StepProps } from '../step-props';
import { AskBody, askOptions } from './ask-b';

export function GoalsStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const stage = useRef<V3MascotStageHandle>(null);
  const selected = listOf(answer);
  const latest = useRef(selected);
  latest.current = selected;
  const lead = selected.length > 0 ? leadGoal(selected) : null;
  const options = askOptions('goals', t, { mornings: 'sunrise', walk: 'leg', shift: 'briefcase', runs: 'runningShoe', shoes: 'sandal', evenings: 'moon' });

  const done = () => {
    if (busy || latest.current.length === 0) return;
    next({ goals: latest.current });
  };

  return (
    <AskBody
      pastel="butter"
      rig={lead == null ? idleRig : heartRig}
      line={t('v3.goals.ask')}
      masked
      stage={stage}
      footer={
        <V3Button
          label={selected.length === 0 ? t('v3.goals.ctaEmpty') : t('story.goals.cta')}
          onPress={done}
          disabled={selected.length === 0}
          loading={busy}
        />
      }>
      <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('planAnswers.goals', { progress: t('tabs.progress') })}
      </Text>
      <View style={styles.options}>
        {options.map((option) => (
          <V3OptionCard
            key={option.value}
            label={option.label}
            caption={option.value === lead ? t('planAnswers.onPlan', { plan: t('tabs.plan') }) : undefined}
            emoji={option.emoji}
            multi
            disabled={busy}
            selected={selected.includes(option.value)}
            onPress={() => {
              if (busy) return;
              const chosen = toggleOption(latest.current, option.value, { multi: true });
              if (chosen == null) return;
              latest.current = chosen;
              setAnswer(chosen, 'goals');
            }}
          />
        ))}
      </View>
    </AskBody>
  );
}

const styles = StyleSheet.create({
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
  options: { gap: v3Space.sm },
});
