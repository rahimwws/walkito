import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { wakeLabel } from '@/entities/notifications';
import { v3MaxScale, v3Motion, v3Palette, v3Pastels, v3Radius, v3Shadow, v3Space, v3Type, v3Vivid } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { trophyRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Confetti } from '@/shared/ui/v3/confetti';
import { plainOf, splitMarked, V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { useV3NumberRoll } from '@/shared/ui/v3/number-roll';
import { V3PlanCard } from '@/shared/ui/v3/plan-card';
import { V3Body } from '@/shared/ui/v3/screen';

import { dayLabel, PLAN_NAME_KEYS, retestAt, revealOf } from '../../model/reveal';
import { wakeGiven } from '../../model/outcome';
import { WAKE_DEFAULT_MINUTES } from '../../model/plan-card';
import { V3Enter } from '../enter';
import type { V3StepProps } from '../step-props';
import { useV3PlanCard } from '../use-plan-card';

/** The three figures count up from here, and the confetti goes off a beat later (spec C25). */
const COUNT_AT = 150;
const CONFETTI_AT = 400;
const CONFETTI_PIECES = 16;
const CONFETTI_REACH = 0.3;
const MASCOT = 150;
const STAR = 20;
const STAR_PATH = 'M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.5l-6 3.4 1.3-6.7-5-4.7 6.8-.8z';

/**
 * Screen `plan-reveal` (spec C25): the pay-off. Her plan by name, three big
 * figures, her own card complete with the fourth stamp, three dated lines
 * about what happens next, the one real review, and a button in her voice.
 * The button is the engine's `next` on the last step: it runs the finish and
 * the paywall takes this screen's place.
 *
 * The fourth stamp is earned by the header's last node (chapter 4 is full
 * here), at the same moment the card's fourth slot comes down.
 */
export function PlanRevealStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const [now] = useState(() => Date.now());
  const reveal = revealOf(answers);
  const card = useV3PlanCard(answers, 'reveal');
  const [counting, setCounting] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setCounting(true), COUNT_AT);
    return () => clearTimeout(timer);
  }, []);

  const wake = wakeGiven(answers) ?? WAKE_DEFAULT_MINUTES;
  const timeline: { icon: FluentName; when: string; what: string }[] = [
    { icon: 'sparkles', when: t('v3.reveal.today'), what: t('v3.reveal.todayText') },
    { icon: 'sunrise', when: t('v3.reveal.tomorrow', { time: wakeLabel(wake, language) }), what: t('v3.reveal.tomorrowText') },
    { icon: 'calendar', when: dayLabel(retestAt(now), language), what: t('v3.reveal.recheckText') },
  ];

  return (
    <V3Body
      masked
      contentStyle={styles.content}
      footer={<V3Button label={t('v3.reveal.cta')} onPress={() => next()} loading={busy} />}>
      <View style={styles.head}>
        <V3Enter style={styles.headText}>
          <View style={styles.chip}>
            <FluentIcon name="sparkles" size={20} />
            <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.chrome}>
              {t('v3.reveal.eyebrow')}
            </Text>
          </View>
          <V3Display text={t(PLAN_NAME_KEYS[reveal.kind])} />
        </V3Enter>
        <V3Enter kind="pop" style={styles.mascot}>
          <V3MascotStage rig={trophyRig} state="happy" size={MASCOT} surface={v3Pastels.mint} />
        </V3Enter>
      </View>

      <View style={styles.stats}>
        <Stat text={(count) => t('v3.reveal.statWeeks', { count })} count={reveal.weeks} counting={counting} />
        <Stat text={(count) => t('v3.reveal.statMinutes', { count })} count={reveal.minutes} counting={counting} />
        <Stat text={(count) => t('v3.reveal.statDays', { count })} count={reveal.days} counting={counting} />
      </View>

      <V3Enter delay={120} kind="pop">
        <V3PlanCard {...card} />
      </V3Enter>

      <View style={styles.ahead}>
        <Text style={styles.aheadTitle} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.body}>
          {t('v3.reveal.aheadTitle')}
        </Text>
        <View style={styles.timeline}>
          {timeline.map((row, i) => (
            <View key={row.icon} style={[styles.when, i > 0 && styles.whenLine]} accessible accessibilityLabel={`${row.when}. ${row.what}`}>
              <View style={styles.disc}>
                <FluentIcon name={row.icon} size={22} />
              </View>
              <View style={styles.whenText}>
                <Text style={styles.whenLabel} maxFontSizeMultiplier={v3MaxScale.body}>
                  {row.when}
                </Text>
                <Text style={styles.whatLabel} maxFontSizeMultiplier={v3MaxScale.body}>
                  {row.what}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.review}>
        <View style={styles.stars} accessible accessibilityLabel={t('story.reviews.stars')}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Svg key={i} width={STAR} height={STAR} viewBox="0 0 24 24">
              <Path d={STAR_PATH} fill={v3Vivid[3]} />
            </Svg>
          ))}
        </View>
        <Text style={styles.quote} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('story.reviews.ahmetaz')}
        </Text>
        <Text style={styles.source} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('story.reviews.from')}
        </Text>
      </View>

      <Text style={styles.fine} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('offer.builtBody')}
      </Text>

      <V3Confetti originX={0.82} originY={0.2} count={CONFETTI_PIECES} reach={CONFETTI_REACH} delay={CONFETTI_AT} />
    </V3Body>
  );
}

/** One figure over its label, both from one sentence: `[12] weeks`. The figure counts up; the label is the final sentence's own plural. */
function Stat({ text, count, counting }: { text: (count: number) => string; count: number; counting: boolean }) {
  const runs = splitMarked(text(count));
  const figure = useV3NumberRoll(counting ? count : 0, v3Motion.timing.numberRoll);
  const label = runs
    .filter((run) => !run.lit)
    .map((run) => run.text)
    .join('')
    .trim();
  return (
    <V3Enter delay={60} style={styles.stat}>
      <View accessible accessibilityLabel={plainOf(text(count))} style={styles.statBody}>
        <Text style={styles.figure} maxFontSizeMultiplier={v3MaxScale.display}>
          {figure}
        </Text>
        <Text style={styles.statLabel} maxFontSizeMultiplier={v3MaxScale.body}>
          {label}
        </Text>
      </View>
    </V3Enter>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.xs },
  head: { minHeight: 150 },
  headText: { gap: v3Space.sm, width: '66%' },
  mascot: { position: 'absolute', right: -v3Space.sm, top: -v3Space.sm },
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm - 2,
    height: 32,
    paddingHorizontal: v3Space.md,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.surface,
  },
  chipText: { ...v3Type.label, color: v3Palette.ink },
  stats: { flexDirection: 'row', gap: v3Space.md },
  stat: { flex: 1 },
  statBody: {
    alignItems: 'center',
    minHeight: 112,
    paddingHorizontal: v3Space.xs + 2,
    paddingVertical: v3Space.md,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  figure: { ...v3Type.cardNumber, color: v3Palette.ink, fontVariant: ['tabular-nums'] },
  statLabel: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
  ahead: { gap: v3Space.sm + 2, marginTop: v3Space.sm },
  aheadTitle: { ...v3Type.bodyStrong, color: v3Palette.ink },
  timeline: { borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface, paddingHorizontal: v3Space.lg },
  when: { flexDirection: 'row', gap: v3Space.md, paddingVertical: v3Space.lg },
  whenLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: v3Palette.line },
  disc: { width: 40, height: 40, borderRadius: 20, backgroundColor: v3Palette.page, alignItems: 'center', justifyContent: 'center' },
  whenText: { flex: 1, gap: 2 },
  whenLabel: { ...v3Type.label, color: v3Palette.ink },
  whatLabel: { ...v3Type.caption, color: v3Palette.inkMuted },
  review: { gap: v3Space.sm + 2, padding: v3Space.lg + 2, borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface, boxShadow: v3Shadow.small },
  stars: { flexDirection: 'row', gap: 2 },
  quote: { ...v3Type.body, color: v3Palette.ink },
  source: { ...v3Type.caption, color: v3Palette.inkMuted },
  fine: { ...v3Type.caption, color: v3Palette.inkMuted, paddingHorizontal: v3Space.xs },
});
