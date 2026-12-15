import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { firstStepAt, firstStepMessage, wakeLabel } from '@/entities/notifications';
import { v3MaxScale, v3Palette, v3Radius, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { reminderRig } from '@/shared/ui/mascot';
import { TimePicker } from '@/shared/ui/time-picker';
import { V3Banner } from '@/shared/ui/v3/banner';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';
import { morningPatch, useHabitAnswers, wakeMinutesOf } from './plan-habit';

export function WakeStep(props: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const { height, width, fontScale } = useWindowDimensions();
  const { latest, change, submit } = useHabitAnswers(props);
  const minutes = wakeMinutesOf(props.answers);
  const time = wakeLabel(minutes, language);
  const date = new Intl.DateTimeFormat(language, { weekday: 'short', month: 'short', day: 'numeric' })
    .format(new Date(firstStepAt(Date.now(), minutes)));

  return (
    <V3Body
      footer={
        <>
          <Text style={styles.consent} maxFontSizeMultiplier={v3MaxScale.button}>
            {t('planHabit.permission')}
          </Text>
          <V3Button
            label={t('planHabit.once')}
            onPress={() => submit(morningPatch(latest.current, 'yes'))}
            loading={props.busy}
          />
          <V3Button
            variant="ghost"
            label={t('v3.notify.notNow')}
            onPress={() => submit(morningPatch(latest.current, 'no'))}
            disabled={props.busy}
          />
        </>
      }>
      <View style={styles.date} accessible>
        <FluentIcon name="calendar" size={22} />
        <Text style={styles.when} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('planHabit.tomorrow', { date })}
        </Text>
      </View>
      <V3Display text={t('planHabit.ifThen', { time })} />
      <View style={[styles.clock, (fontScale > 1.2 || width < 360) && styles.stacked]}>
        <Text style={styles.question} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('story.wake.title')}
        </Text>
        <View pointerEvents={props.busy ? 'none' : 'auto'}>
          <TimePicker minutes={minutes} onChange={(value) => change('wake', String(value))} />
        </View>
      </View>
      <V3Banner title={t('planHabit.preview')} time={time} body={firstStepMessage(language).title} behind={0} />
      {height >= 740 && fontScale < 1.35 && (
        <View style={styles.mascot}>
          <V3MascotStage rig={reminderRig} disc="mint" size={124} />
        </View>
      )}
    </V3Body>
  );
}

const styles = StyleSheet.create({
  date: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm,
    paddingHorizontal: v3Space.md,
    paddingVertical: v3Space.sm,
    backgroundColor: v3Palette.surface,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
  },
  when: { ...v3Type.label, color: v3Palette.ink, flexShrink: 1 },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: v3Space.md,
    paddingVertical: v3Space.sm,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  question: { ...v3Type.bodyStrong, flexShrink: 1, color: v3Palette.ink },
  mascot: { alignItems: 'center', paddingTop: v3Space.sm },
  consent: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center', marginBottom: v3Space.xs },
});
