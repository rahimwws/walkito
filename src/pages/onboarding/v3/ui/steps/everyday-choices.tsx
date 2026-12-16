import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3MaxScale, v3Palette, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { V3OptionCard } from '@/shared/ui/v3/option-card';

import { activityBranch, selectedChoice, type EverydayQuestion } from '../../model/everyday-care';
import { V3_QUESTIONS } from '../../model/questions';
import { answersAfter, type V3Answers } from '../../model/steps';
import type { V3StepProps } from '../step-props';
import { askOptions } from './ask-b';
import { CTile } from './c-tile';

const LEADS = {
  day: { sit8: 'couch', sit4: 'briefcase', feet: 'leg' },
  runner: { new: 'seedling', casual: 'runningShoe', regular: 'personRunning', racing: 'bullseye', serious: 'fire' },
} as const;

export function useEverydayChoices(
  { answers, busy, next, setAnswer }: V3StepProps,
  patch: (answers: V3Answers, skip?: boolean) => V3Answers | null,
) {
  const submitted = useRef<V3Answers | null>(null);
  const latest = useRef(answers);
  latest.current = answers;
  const pick = (key: EverydayQuestion, value: string) => {
    if (busy || submitted.current === answers) return;
    if ((key === 'day' || key === 'runner') && activityBranch(latest.current) !== key) return;
    latest.current = answersAfter(latest.current, key, [value]);
    setAnswer([value], key);
  };
  const advance = (skip = false) => {
    if (busy || submitted.current === answers) return;
    const result = patch(latest.current, skip);
    if (result == null) return;
    submitted.current = answers;
    next(result);
  };
  return { answers, busy, pick, advance, ready: patch(answers) != null };
}

export function EverydayChoices({ question, group, children }: {
  question: EverydayQuestion;
  group: ReturnType<typeof useEverydayChoices>;
  children?: ReactNode;
}) {
  const t = useT();
  const { width, fontScale } = useWindowDimensions();
  const followUp = question === 'day' || question === 'runner';
  const grid = !followUp && width >= 360 && fontScale <= 1.15;
  const selected = selectedChoice(group.answers, question);
  const options = askOptions(question, t, followUp ? LEADS[question] : undefined);
  const title = V3_QUESTIONS[question].title(t);
  return (
    <View style={styles.section}>
      {question !== 'role' && (
        <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
          {title}
        </Text>
      )}
      {children}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={title}
        accessibilityState={{ disabled: group.busy }}
        pointerEvents={group.busy ? 'none' : 'auto'}
        style={[styles.options, grid && styles.grid]}>
        {options.map((option) => {
          const label = option.value === 'unsure' ? t('everydayCare.unsure') : option.label;
          const checked = selected === option.value;
          const choose = () => group.pick(question, option.value);
          if (!grid) {
            return (
              <V3OptionCard
                key={option.value}
                label={label}
                caption={option.caption}
                emoji={option.emoji}
                selected={checked}
                disabled={group.busy}
                onPress={choose}
              />
            );
          }
          return (
            <View key={option.value} style={styles.cell}>
              <CTile label={label} selected={checked} onPress={choose} corner={option.emoji != null} style={styles.tile}>
                {option.emoji != null ? (
                  <>
                    <FluentIcon name={option.emoji} size={v3Size.optionLead} />
                    <Text style={styles.role} maxFontSizeMultiplier={v3MaxScale.body}>{label}</Text>
                  </>
                ) : (
                  <View style={styles.choice}>
                    <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>{label}</Text>
                    <View style={styles.tick}>
                      {checked && <HugeiconsIcon icon={Tick02Icon} color={v3Palette.violet} strokeWidth={2.5} size={18} />}
                    </View>
                  </View>
                )}
              </CTile>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: v3Space.md },
  title: { ...v3Type.heading, color: v3Palette.ink },
  options: { gap: v3Space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { flexBasis: '46%', flexGrow: 1, minHeight: v3Size.chipHeight },
  tile: { flexGrow: 1 },
  role: { ...v3Type.label, color: v3Palette.ink, alignSelf: 'stretch', textAlign: 'center', marginTop: v3Space.xs },
  choice: { flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center', gap: v3Space.xs },
  label: { ...v3Type.label, color: v3Palette.ink, flex: 1 },
  tick: { width: 18 },
});
