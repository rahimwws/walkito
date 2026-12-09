import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { RoundAction } from './round-action';
import { TodayCard } from './today-card';

export type DayOneResumeProps = {
  /** The move they left on, from 1, and how many there are. */
  step: number;
  total: number;
  /** How far into the whole session they were, 0 to 1. */
  progress: number;
  /** Whole minutes still to go, at least 1. */
  minutes: number;
  onResume: () => void;
};

/**
 * "Continue Day 1": a session left half-done, on the top of Home with its
 * place and what is left of it, and a play button ringed with how far they
 * got. Shown only while Day 1 is not on record; the same run, carried on
 * from where it was, never started over.
 */
export function DayOneResume({ step, total, progress, minutes, onResume }: DayOneResumeProps) {
  const t = useT();
  return (
    <TodayCard style={styles.card}>
      <View style={styles.text}>
        <Text style={styles.title} maxFontSizeMultiplier={1.4}>
          {t('home.day1.resume.title')}
        </Text>
        <Text style={styles.meta} maxFontSizeMultiplier={1.4}>
          {t('home.day1.resume.meta', { step, total, minutes: t('quick.minutes', { count: minutes }) })}
        </Text>
      </View>
      <RoundAction icon={PlayIcon} label={t('home.day1.resume.title')} onPress={onResume} progress={progress} />
    </TodayCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  text: { flex: 1, gap: 2 },
  title: { ...fonts.heavy(22, -0.4), color: colors.text },
  meta: { ...fonts.regular(17), color: colors.text2 },
});
