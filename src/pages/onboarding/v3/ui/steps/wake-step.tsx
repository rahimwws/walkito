import { StyleSheet, View } from 'react-native';

import { wakeLabel } from '@/entities/notifications';
import { v3MaxScale, v3Palette, v3Pastels, v3Radius, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { idleRig } from '@/shared/ui/mascot';
import { TimePicker } from '@/shared/ui/time-picker';
import { V3Button } from '@/shared/ui/v3/button';

import { moved, wakeOf } from '../../../model/story';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';
import { CMarked } from './c-marked';

/**
 * When she gets up, minutes past midnight, kept as a string (`'420'`)
 * (spec C19). The wheel is the system's own and follows the phone's 12 or 24
 * hour setting; under it, the first promise with a clock time on it
 * rewrites itself as the wheel turns.
 *
 * The button writes the time on the wheel even when it was never moved: 7:00
 * left as it is is an answer, and the reminder is set from it
 * (`reminderFrom`). The engine counts `wake_time_set`.
 */
export function WakeStep({ answers, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const minutes = wakeOf(answers);
  return (
    <CAskSheet
      rig={idleRig}
      line={moved(answers) ? t('v3.wake.askMoved') : t('v3.wake.ask')}
      footer={<V3Button label={t('v3.wake.cta')} onPress={() => next({ wake: String(minutes) })} loading={busy} />}>
      <View style={styles.wheel}>
        <TimePicker minutes={minutes} onChange={(value) => setAnswer(String(value))} variant="wheel" />
      </View>
      <View style={styles.result}>
        <FluentIcon name="morning" size={34} />
        <CMarked
          text={t('v3.wake.result', { time: wakeLabel(minutes, language) })}
          style={styles.resultText}
          maxFontSizeMultiplier={v3MaxScale.body}
        />
      </View>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  wheel: {
    minHeight: 156,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingVertical: v3Space.lg,
    paddingHorizontal: v3Space.lg + 2,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Pastels.mint,
  },
  resultText: { ...v3Type.bodyStrong, flex: 1, color: v3Palette.ink },
});
