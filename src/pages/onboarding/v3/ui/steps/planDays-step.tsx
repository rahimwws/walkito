import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3MaxScale, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { thinkingRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Chips } from '@/shared/ui/v3/chips';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import {
  RHYTHM_DAYS,
  RHYTHM_MINUTES,
  daysOf,
  minutesOf,
  weeklyMinutes,
  type RhythmDays,
  type RhythmMinutes,
} from '../../model/rhythm';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';
import { CMarked } from './c-marked';
import { useHabitAnswers, weekPatch } from './plan-habit';

export function PlanDaysStep(props: V3StepProps) {
  const t = useT();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 365 || fontScale > 1.15;
  const { latest, change, submit } = useHabitAnswers(props);
  const days = daysOf(props.answers);
  const minutes = minutesOf(props.answers);
  const selected = listOf(props.answers.equipment);
  const equipment = V3_QUESTIONS.equipment.options.map(({ value, label }) => ({ value, label: label(t) }));
  const singleColumn = stacked || equipment.some(({ label }) => label.split(/\s+/).some((word) => word.length > 11));
  const hasKit = selected.some((value) => value !== 'none');

  const toggle = (value: string) => {
    const current = listOf(latest.current.equipment);
    const updated = toggleOption(current, value, { multi: true, exclusive: 'none' });
    if (updated == null) return;
    void Haptics.selectionAsync();
    change('equipment', updated);
  };

  return (
    <CAskSheet
      rig={thinkingRig}
      state="thinking"
      line={t('planHabit.week')}
      footer={
        <V3Button
          label={t(hasKit ? 'v3.chrome.next' : 'planHabit.without')}
          onPress={() => submit(weekPatch(latest.current))}
          loading={props.busy}
        />
      }>
      <View style={[styles.row, stacked && styles.stacked]} pointerEvents={props.busy ? 'none' : 'auto'}>
        <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>{t('v3.rhythm.days')}</Text>
        <V3Chips
          style={stacked ? undefined : styles.choices}
          accessibilityLabel={t('v3.rhythm.days')}
          value={days}
          options={(Object.keys(RHYTHM_DAYS) as RhythmDays[]).map((value) => ({
            value,
            label: String(RHYTHM_DAYS[value]),
            accessibilityLabel: t(`onboarding.days.${value}`),
          }))}
          onChange={(value) => change('planDays', [value])}
        />
      </View>
      <View style={[styles.row, stacked && styles.stacked]} pointerEvents={props.busy ? 'none' : 'auto'}>
        <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>{t('planHabit.minutes')}</Text>
        <V3Chips
          style={stacked ? undefined : styles.choices}
          accessibilityLabel={t('planHabit.minutes')}
          value={minutes}
          options={(Object.keys(RHYTHM_MINUTES) as RhythmMinutes[]).map((value) => ({
            value,
            label: String(RHYTHM_MINUTES[value]),
            accessibilityLabel: t(`onboarding.minutes.${value}`),
          }))}
          onChange={(value) => change('planMinutes', [value])}
        />
      </View>
      <View accessibilityLiveRegion="polite">
        <CMarked
          text={t('planHabit.total', { minutes: weeklyMinutes(days, minutes) })}
          style={styles.total}
          maxFontSizeMultiplier={v3MaxScale.body}
        />
      </View>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.heading} maxFontSizeMultiplier={v3MaxScale.title}>
          {t('onboarding.equipment.title')}
        </Text>
        <Text style={styles.note} maxFontSizeMultiplier={v3MaxScale.body}>{t('planHabit.equipment')}</Text>
      </View>
      <View style={styles.grid}>
        {equipment.map(({ value, label }) => {
          const checked = selected.includes(value);
          return (
            <Pressable
              key={value}
              accessibilityRole="checkbox"
              accessibilityLabel={label}
              accessibilityState={{ checked, disabled: props.busy }}
              disabled={props.busy}
              onPress={() => toggle(value)}
              style={({ pressed }) => [styles.item, singleColumn && styles.full, checked && styles.chosen, pressed && styles.pressed]}>
              <View style={[styles.box, checked && styles.mark]}>
                {checked && <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={2.6} />}
              </View>
              <Text style={styles.itemText} maxFontSizeMultiplier={v3MaxScale.body}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.note} maxFontSizeMultiplier={v3MaxScale.body}>{t('planHabit.settings')}</Text>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: v3Space.md },
  stacked: { flexDirection: 'column', alignItems: 'stretch', gap: v3Space.xs },
  label: { ...v3Type.label, color: v3Palette.ink, flexShrink: 1 },
  choices: { width: '56%' },
  total: { ...v3Type.bodyStrong, color: v3Palette.ink },
  intro: { gap: v3Space.xs, paddingTop: v3Space.md, borderTopWidth: StyleSheet.hairlineWidth, borderColor: v3Palette.line },
  heading: { ...v3Type.heading, color: v3Palette.ink },
  note: { ...v3Type.caption, color: v3Palette.inkMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.sm },
  item: {
    flexBasis: '46%',
    flexGrow: 1,
    minHeight: v3Size.buttonHeightSmall,
    padding: v3Space.sm,
    alignItems: 'center',
    flexDirection: 'row',
    gap: v3Space.sm,
    borderRadius: v3Radius.tile,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
  itemText: { ...v3Type.label, color: v3Palette.ink, flex: 1 },
  full: { flexBasis: '100%' },
  chosen: { borderColor: v3Palette.violet, backgroundColor: v3Palette.violetSoft },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: v3Size.line,
    borderColor: v3Palette.markRing,
  },
  mark: { borderColor: v3Palette.violet, backgroundColor: v3Palette.violet },
  pressed: { opacity: 0.65 },
});
