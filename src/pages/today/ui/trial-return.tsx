import { StyleSheet, Text, View } from 'react-native';

import { useIntake } from '@/entities/profile';
import { checkInOn, exerciseById, morningHistory, planReasonLine } from '@/entities/program';
import { isWeekTrial, trialDay, useTrialWindow } from '@/entities/purchase';
import { colors, fonts, v3MaxScale } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { dayLabel } from '@/shared/lib/plan-checks';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import type { TodayWork } from '../model/today-work';
import { trialChange, trialMorning } from '../model/trial-return';
import { TodayCard } from './today-card';

export function TrialReturn({ work }: { work: TodayWork }) {
  const t = useT();
  const language = useLanguage();
  const intake = useIntake();
  const trial = useTrialWindow();
  const now = Date.now();
  const day = trialDay(now);
  if (trial == null || !isWeekTrial(trial) || day == null || day < 2 || day > 5) return null;
  const history = morningHistory(intake, now);
  const last = trialMorning(history.readings, (n) => checkInOn(n)?.at, trial.startedAt, now);
  const change = trialChange(work);
  const body = () => {
    switch (change.kind) {
      case 'test': return t('trialPath.test');
      case 'rest': return t('trialPath.rest');
      case 'adjusted': return planReasonLine(t, change.reason) ?? t('trialPath.lighter');
      case 'new': return t('home.today.tomorrowNew', { move: exerciseById(change.id).title });
      case 'planned': return t('trialPath.same');
    }
  };
  return (
    <TodayCard style={styles.card}>
      <View style={styles.copy} {...REPLAY_MASK}>
        <View style={styles.header}>
          <FluentIcon name="calendar" size={24} />
          <Text maxFontSizeMultiplier={v3MaxScale.title} accessibilityRole="header" style={styles.title}>{t('trialPath.day', { day })}</Text>
        </View>
        {last != null && history.today == null && (
          <Text maxFontSizeMultiplier={v3MaxScale.body} style={styles.text}>{t('trialPath.last', { date: dayLabel(last.at, language), score: last.score })}</Text>
        )}
        <Text maxFontSizeMultiplier={v3MaxScale.body} style={styles.text}>{body()}</Text>
      </View>
    </TodayCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18 },
  copy: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { ...fonts.semibold(19), flexShrink: 1, color: colors.text },
  text: { ...fonts.regular(18), color: colors.text2 },
});
