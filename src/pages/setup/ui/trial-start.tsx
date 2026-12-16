import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById, useNextSession } from '@/entities/program';
import { takeWelcomeOwed } from '@/entities/purchase';
import { DAY_ONE_MINUTES, dayOneDone, dayOneRun, type DayOneRun } from '@/features/first-session';
import { GentleDay, gentleDayToday, useGentleDay } from '@/features/gentle-day';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { dayLabel } from '@/shared/lib/plan-checks';
import { Action } from '@/shared/ui/dawn';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { DayOneSession } from '@/widgets/day-one-session';
import { acknowledgePainRule, painRulePending, readPlaylistResume } from '@/widgets/session-player';

export function TrialStart() {
  const t = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const gentle = useGentleDay();
  const next = useNextSession();
  const [run, setRun] = useState<DayOneRun | null>(null);
  const started = useRef(false);
  const ready = !gentle && !dayOneDone();
  const first = ready ? dayOneRun() : null;
  const resume = first != null && readPlaylistResume(first.steps.map((step) => step.exerciseId)) != null;
  const move = first?.steps[0]?.exerciseId;
  const rule = ready && painRulePending();

  useEffect(() => {
    track('purchase_welcome_viewed');
  }, []);

  const start = () => {
    if (!ready || gentleDayToday() || dayOneDone()) {
      takeWelcomeOwed();
      return;
    }
    if (started.current) return;
    started.current = true;
    if (rule) acknowledgePainRule();
    track('purchase_welcome_started');
    track('day1_session_started', { via: resume ? 'resume' : 'start' });
    setRun(dayOneRun());
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: Math.max(16, insets.bottom) }]} {...REPLAY_MASK}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <FluentIcon name="seedling" size={52} />
        <Text accessibilityRole="header" style={styles.title}>{t('trialPath.start')}</Text>
        {gentle ? <GentleDay /> : ready && move != null ? (
          <>
            <Text style={styles.text}>{t('offer.welcome.dayOneLine')}</Text>
            <View style={styles.card}>
              <ExerciseThumbnail exerciseId={move} width={84} />
              <Text style={styles.move}>{exerciseById(move).title}</Text>
            </View>
            {rule && <Text style={styles.text}>{t('player.painRule.body')}</Text>}
          </>
        ) : (
          <Text style={styles.text}>
            {next != null ? t('trialPath.next', { date: dayLabel(next.at, language) }) : t('tomorrowCare.body')}
          </Text>
        )}
      </ScrollView>
      <Action
        play={ready}
        label={!ready ? t('v3.chrome.next') : resume ? t('home.day1.resume.title') : t('offer.welcome.dayOneCta', { minutes: DAY_ONE_MINUTES })}
        onPress={start}
      />
      {ready && (
        <Pressable accessibilityRole="button" style={styles.later} onPress={() => takeWelcomeOwed()}>
          <Text style={styles.text}>{t('setup.save.later')}</Text>
        </Pressable>
      )}
      <DayOneSession run={run} onClose={() => takeWelcomeOwed()} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 22 },
  content: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24, gap: 20 },
  title: { ...fonts.bold(32, -0.6), color: colors.text },
  text: { ...fonts.regular(19), color: colors.text2 },
  move: { ...fonts.semibold(19), flex: 1, color: colors.text },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 24, backgroundColor: colors.surface },
  later: { minHeight: 54, alignItems: 'center', justifyContent: 'center' },
});
