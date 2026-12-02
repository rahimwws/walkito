import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { V3Ask, useV3AskReply } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { V3OptionCard } from '@/shared/ui/v3/option-card';
import { idleRig, heartRig } from '@/shared/ui/mascot';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { durationReplyKey } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

/**
 * Screen `duration` (C06): how long it has hurt. One answer; the mascot
 * answers it in words, which are the most human lines of the flow, and the
 * screen moves on by itself (a tap on the answer goes now). `weeks` makes the
 * plan start one step lighter (`recentStart`).
 */
export function DurationStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const question = V3_QUESTIONS.duration;
  const chosen = listOf(answer)[0];
  const { stage, screenReader, pick } = useV3AskReply();

  const choose = (value: string) => {
    setAnswer([value]);
    const line = durationReplyKey(value);
    pick({ rig: heartRig, state: 'idle', line: line == null ? undefined : t(line) }, () => next(), value === chosen);
  };

  return (
    <V3Ask
      tint="sky"
      rig={idleRig}
      line={t('v3.duration.ask')}
      stage={stage}
      masked
      footer={screenReader ? <V3Button label={t('v3.chrome.next')} onPress={() => next()} disabled={chosen == null} loading={busy} /> : undefined}>
      <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('v3.duration.hint')}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {question.options.map((option) => (
          <V3OptionCard
            key={option.value}
            label={option.label(t)}
            emoji={option.emoji}
            selected={chosen === option.value}
            onPress={() => choose(option.value)}
          />
        ))}
      </View>
    </V3Ask>
  );
}

const styles = StyleSheet.create({
  hint: { ...v3Type.caption, color: v3Palette.inkMuted },
  options: { gap: v3Space.md - 2 },
});
