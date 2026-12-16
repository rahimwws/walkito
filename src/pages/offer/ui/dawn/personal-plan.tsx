import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { painAreasOf, whereKey } from '@/entities/leg-zone';
import { useIntake, useStory } from '@/entities/profile';
import { firstStepOn, intakeScore, planSettings, usePlanVersion, useProgramState } from '@/entities/program';
import { DAY_ONE_MINUTES, dayOneDone } from '@/features/first-session';
import { useGentleDay } from '@/features/gentle-day';
import { colors, target } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme, useTokens } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { MascotStill, thumbsUpRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { PLAN_REVIEW, personalPlanOf } from '../../model/personal-plan';
import { splitHighlight } from '../../model/plans';
import { BAR_SCALE, GUTTER, GUTTER_COMPACT, dawnStyles, dawnType } from './look';

type PersonalPlanProps = {
  name: string;
  freeDays: number | null;
  busy: boolean;
  onNext: () => void;
  onSkip: () => void;
};

export function PersonalPlan({ name, freeDays, busy, onNext, onSkip }: PersonalPlanProps) {
  const t = useT();
  const scheme = useColorScheme();
  const { colors: hex } = useTokens();
  const insets = useSafeAreaInsets();
  const compact = useWindowDimensions().height < 740;
  const gutter = compact ? GUTTER_COMPACT : GUTTER;
  const intake = useIntake();
  const story = useStory();
  const program = useProgramState();
  const gentle = useGentleDay();
  usePlanVersion();

  const plan = personalPlanOf({
    name,
    freeDays,
    goals: story?.goals ?? [],
    settings: program.phase === 'program' && (story != null || intake != null) ? planSettings() : null,
    done: dayOneDone(),
    resting: gentle,
    safety: intake?.safety,
  });
  const areas = intake != null && !intake.pain.includes('none') ? painAreasOf(intake.pain) : [];
  const places = areas.map((area) => whereKey(area, intake?.side)).filter((key) => key != null);
  const first = firstStepOn(1);
  const score = first == null ? null : intakeScore(intake, program.startDate, first);
  const headline = plan.goal ? t('personalOffer.goal', { goal: t(plan.goal) }) : t('personalOffer.title');
  const free = plan.free === 'personalOffer.freeStart'
    ? t(plan.free, { duration: t('quick.minutes', { count: DAY_ONE_MINUTES }) })
    : t(plan.free);

  return (
    <View style={styles.full}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View
        pointerEvents="none"
        style={[styles.wash, { experimental_backgroundImage: `linear-gradient(180deg, ${hex.accentSoft}, ${hex.bg})` }]}
      />
      <View style={[styles.nav, { paddingHorizontal: gutter, paddingTop: insets.top + 4 }]}>
        <View style={styles.navEnd} />
        <View accessible accessibilityLabel={t('personalOffer.page', { page: 1 })} style={styles.dots}>
          <View style={[styles.dot, styles.active]} />
          <View style={styles.dot} />
        </View>
        <View style={styles.navEnd}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={() => {
              void Haptics.selectionAsync();
              onSkip();
            }}
            style={({ pressed }) => [styles.skip, (pressed || busy) && styles.dim]}>
            <Text style={styles.label} maxFontSizeMultiplier={BAR_SCALE}>{t('offer3.notNow')}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingHorizontal: gutter }} showsVerticalScrollIndicator={false}>
        <ReplayMask style={[styles.content, compact && styles.compact]}>
          <View style={styles.summary}>
            <View style={styles.ready}>
              <MascotStill rig={thumbsUpRig} size={56} surface={hex.accentSoft} />
              <Text style={styles.label}>
                {plan.name ? t('offer3.eyebrowNamed', { name: plan.name }) : t('offer3.eyebrow')}
              </Text>
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {splitHighlight(headline).map((run, i) => (
                <Text key={i} style={run.lit && styles.lit}>{run.text}</Text>
              ))}
            </Text>
            {plan.target != null && (
              <Text style={styles.label} accessibilityLabel={t('onboarding.week.cadence', { count: plan.target.days, minutes: plan.target.minutes })}>
                {t('personalOffer.target', plan.target)}
              </Text>
            )}
            {places.length > 0 && (
              <View style={styles.chips}>
                {places.map((key) => (
                  <View key={key} style={styles.badge}><Text style={styles.label}>{t(key)}</Text></View>
                ))}
                {score != null && (
                  <View style={styles.badge}>
                    <Text style={styles.label}>{t('personalOffer.first', { score })}</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>{t('yourPlanCare.subscription')}</Text>
            <Benefit icon="strength" label={t('personalOffer.sessions')} />
            <Benefit icon="target" label={t('personalOffer.checks')} />
            <View style={dawnStyles.rule} />
            <Text accessibilityRole="header" style={styles.sectionTitle}>{t('personalOffer.without')}</Text>
            <Benefit icon="sunrise" label={free} />
          </View>

          <View style={styles.card}>
            <View style={styles.reviewHeader}>
              <View accessible accessibilityLabel={t('story.reviews.stars')} style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <HugeiconsIcon key={star} icon={StarIcon} color={colors.warn} size={17} strokeWidth={2.2} />
                ))}
              </View>
              <Text style={dawnStyles.soft}>{t('personalOffer.reviewBy', { name: PLAN_REVIEW.author })}</Text>
            </View>
            <Text style={dawnStyles.body} accessibilityLanguage="en-US">{t(PLAN_REVIEW.quote)}</Text>
          </View>
        </ReplayMask>
      </ScrollView>

      <View style={[styles.footer, { paddingHorizontal: gutter, paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Action label={t(plan.next)} onPress={onNext} disabled={busy} />
      </View>
    </View>
  );
}

function Benefit({ icon, label }: { icon: FluentName; label: string }) {
  return (
    <View style={styles.benefit}>
      <FluentIcon name={icon} size={24} />
      <Text style={[dawnStyles.body, styles.detail]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: colors.bg },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: '58%' },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navEnd: { flex: 1, alignItems: 'flex-end' },
  skip: { minHeight: target.min, paddingHorizontal: 14, paddingVertical: 8, maxWidth: '100%', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.surface },
  dim: { opacity: 0.5 },
  scroll: { flex: 1 },
  content: { paddingTop: 4, paddingBottom: 16, gap: 16 },
  compact: { gap: 12 },
  summary: { gap: 8 },
  ready: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { ...dawnType.title, color: colors.text },
  lit: { color: colors.accent },
  label: { ...dawnType.bodyStrong, color: colors.text, flexShrink: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  card: {
    gap: 12,
    padding: 18,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  sectionTitle: { ...dawnType.option, color: colors.text },
  benefit: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  detail: { flex: 1 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  stars: { flexDirection: 'row', gap: 3 },
  footer: { paddingTop: 12, gap: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.text3 },
  active: { width: 22, backgroundColor: colors.accent },
});
