import { StyleSheet, View } from 'react-native';

import { v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { TimePicker } from '@/shared/ui/time-picker';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body } from '@/shared/ui/v3/screen';

import { wakeOf } from '../../../model/story';
import type { V3StepProps } from '../step-props';

/**
 * When she gets up, minutes past midnight, kept as a string (`'420'`).
 *
 * The button writes the time on the wheel even when it was never moved:
 * 7:00 left as it is is an answer, and the reminder is set from it
 * (`reminderFrom`). The engine counts `wake_time_set`.
 *
 * PROVISIONAL placeholder: the system's own wheel.
 */
export function WakeStep({ answers, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const minutes = wakeOf(answers);
  return (
    <V3Body
      title={t('story.wake.title')}
      footer={<V3Button label={t('onboarding.cta.continue')} onPress={() => next({ wake: String(minutes) })} loading={busy} />}>
      <View style={styles.wheel}>
        <TimePicker minutes={minutes} onChange={(value) => setAnswer(String(value))} variant="wheel" />
      </View>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  wheel: { alignItems: 'center', marginTop: v3Space.xl },
});
