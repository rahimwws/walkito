import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { storyOf } from '@/entities/profile';
import { RETEST_MINUTES, exerciseById, useNextSession } from '@/entities/program';
import { requestDayOneStart } from '@/entities/session';
import { DAY_ONE_MINUTES, dayOneDone, dayOneRun } from '@/features/first-session';
import { GentleDay, gentleDayToday, useGentleDay } from '@/features/gentle-day';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { requestProgram } from '@/shared/lib/program';
import { Action } from '@/shared/ui/dawn';
import { acknowledgePainRule, painRulePending, readPlaylistResume } from '@/widgets/session-player';

/**
 * "You're in": once, after a purchase or a restore, as the app opens up.
 *
 * Nike-minimal (addendum v2): white, a big black tick, the title, the plan's
 * name, one line, and one black capsule. With no session on record the capsule
 * is "Day 1 is ready · 2 min" and starts the two-minute Day 1 on Home
 * (`requestDayOneStart`: the same run as Home's "Day 1" card), never the Foot
 * Check; once there is one, it goes to Today with today's session started
 * (`requestProgram`, which the tabs act on). A one-way door: gestures and
 * Android's back are off. Nothing celebrates.
 */
export function YoureInPage() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const t = useT();
  const [story] = useState(storyOf);
  const gentle = useGentleDay();
  const [dayOneOwed] = useState(() => !dayOneDone());
  const showRule = dayOneOwed && painRulePending();
  const resume = dayOneOwed && readPlaylistResume(dayOneRun().steps.map((move) => move.exerciseId)) != null;
  const language = useLanguage();
  const next = useNextSession();
  const later = !dayOneOwed && !next?.open;
  const preview = later && next != null
    ? [
        new Intl.DateTimeFormat(language, { weekday: 'long', month: 'short', day: 'numeric' }).format(next.at),
        next.day.type === 'test' ? t('testday.intro.title') : next.day.exercises[0] ? exerciseById(next.day.exercises[0].id).title : null,
        t('quick.minutes', { count: next.day.type === 'test' ? RETEST_MINUTES : next.day.minutes }),
      ].filter(Boolean).join(' · ')
    : null;

  useEffect(() => {
    track('purchase_welcome_viewed');
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, []);

  const start = () => {
    if (gentleDayToday()) {
      navigation.goBack();
      return;
    }
    track('purchase_welcome_started');
    if (showRule) acknowledgePainRule();
    if (dayOneOwed) requestDayOneStart();
    else requestProgram(later ? { kind: 'plan' } : { kind: 'today' });
    navigation.goBack();
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.mark}>
          <HugeiconsIcon icon={Tick02Icon} size={46} color={colors.accent} strokeWidth={2.5} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {t('offer.welcome.title')}
        </Text>
        {story != null && <Text style={styles.plan}>{t(`story.plan.${story.kind}`)}</Text>}
        {gentle ? <GentleDay /> : (
          <Text style={styles.line}>{preview ?? t(dayOneOwed ? 'offer.welcome.dayOneLine' : later ? 'dawnOffer.week.title' : 'offer.welcome.line')}</Text>
        )}
        {!gentle && showRule && <Text style={styles.line}>{t('player.painRule.body')}</Text>}
      </ScrollView>
      <Action
        label={gentle ? t('common.done') : resume ? t('firstRun.session.resume') : dayOneOwed ? t('offer.welcome.dayOneCta', { minutes: DAY_ONE_MINUTES }) : t(later ? 'firstRun.week.cta' : 'offer.welcome.cta')}
        play={!gentle && !later}
        onPress={start}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  mark: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.accentSoft, justifyContent: 'center', alignItems: 'center' },
  content: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  title: { ...fonts.bold(34, -0.4), color: colors.text, marginTop: 16 },
  plan: { ...fonts.semibold(20), color: colors.text },
  line: { ...fonts.regular(19), color: colors.text2 },
});
