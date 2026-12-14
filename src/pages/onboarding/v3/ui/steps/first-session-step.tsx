import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { DAY_ONE_MINUTES, dayOneRun, type DayOneRun } from '@/features/first-session';
import { v3MaxScale, v3Palette, v3Radius, v3Shadow, v3Space, v3Type } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { DayOneSession } from '@/widgets/day-one-session';
import { posterFor } from '@/widgets/session-player';
import { exerciseById } from '@/entities/program';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import { safetyOutcome } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

/** The first screen of the session sheet is its intro; it comes up a beat after this page. */
const OPEN_AFTER_MS = 500;
/** A closing page sheet needs this long to leave before the flow moves on. */
const SHEET_AWAY_MS = 750;
const PHOTO_SHAPE = 4 / 3;

/**
 * Screen `first-session`: the two free minutes, before anything else is asked.
 *
 * The page is the pliability card (the move's photograph, its name, the
 * minutes, one big Start) and the session itself is the app's own Day 1
 * player in its page sheet, which opens by itself a beat after the page: its
 * first screen is the intro with the pain rule and Begin. Finished, it is
 * filed as Day 1 (`finishDayOne`, inside the sheet) and the flow moves on.
 * Closed early, nothing is filed: this page comes back with Continue and a
 * "Not now" that goes on without it.
 *
 * Somebody whose safety answers ask for a doctor first is not put in front of
 * it: the page says so and the session is one tap, not the default.
 */
export function FirstSessionStep({ answers, setAnswer, next }: V3StepProps) {
  const t = useT();
  const care = (() => {
    const outcome = safetyOutcome(listOf(answers.safety).filter((value) => value !== 'none'));
    return outcome.kind === 'sheet' && outcome.sheet === 'doctor';
  })();
  const [run, setRun] = useState<DayOneRun | null>(null);
  const [stopped, setStopped] = useState(false);
  const [started, setStarted] = useState(false);
  const moving = useRef(false);
  const preview = dayOneRun();
  const poster = posterFor(preview.steps[0].exerciseId);
  const first = exerciseById(preview.steps[0].exerciseId).title;
  useV3ScreenTint('lilac');

  const open = () => {
    track('day1_session_started', { via: 'onboarding' });
    setStarted(true);
    setStopped(false);
    setRun(dayOneRun());
  };

  useEffect(() => {
    if (care) return undefined;
    const timer = setTimeout(open, OPEN_AFTER_MS);
    return () => clearTimeout(timer);
    // Once, as the page arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const move = (value: 'done' | 'passed') => {
    if (moving.current) return;
    moving.current = true;
    setAnswer(value);
    setTimeout(() => next({ 'first-session': value }), value === 'done' ? SHEET_AWAY_MS : 0);
  };

  const onClose = ({ finished }: { finished: boolean }) => {
    setRun(null);
    if (finished) move('done');
    else setStopped(true);
  };

  const title = care ? t('firstRun.session.careTitle') : t('firstRun.session.title');
  const body = care ? t('firstRun.session.careBody') : stopped ? t('firstRun.session.stoppedBody') : t('firstRun.session.body');

  return (
    <>
      <V3Body
        masked
        contentStyle={styles.content}
        footer={
          care ? (
            <>
              <V3Button label={t('firstRun.continue')} onPress={() => move('passed')} />
              <V3Button label={t('firstRun.session.careStart')} variant="ghost" onPress={open} />
            </>
          ) : (
            <>
              <V3Button label={started || stopped ? t('firstRun.session.resume') : t('firstRun.session.start')} onPress={open} />
              <V3Button label={t('firstRun.session.later')} variant="ghost" onPress={() => move('passed')} />
            </>
          )
        }>
        <View style={styles.card}>
          {poster != null && (
            <View style={styles.photoBox}>
              <Image source={poster} resizeMode="cover" style={[styles.photo, { width: '100%', aspectRatio: PHOTO_SHAPE }]} />
              <View style={styles.pill}>
                <Text style={styles.pillText} maxFontSizeMultiplier={v3MaxScale.chrome}>
                  {t('firstRun.session.free')}
                </Text>
              </View>
            </View>
          )}
          <View style={styles.cardBody}>
            <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
              {title}
            </Text>
            <View style={styles.meta}>
              <HugeiconsIcon icon={Clock01Icon} size={20} color={v3Palette.inkMuted} strokeWidth={2} />
              <Text style={styles.metaText} maxFontSizeMultiplier={v3MaxScale.body}>
                {care ? t('firstRun.session.careMeta') : t('firstRun.session.meta', { minutes: DAY_ONE_MINUTES, move: first })}
              </Text>
            </View>
            <Text style={styles.body} maxFontSizeMultiplier={v3MaxScale.body}>
              {body}
            </Text>
          </View>
        </View>
      </V3Body>
      <DayOneSession run={run} onClose={onClose} />
    </>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', paddingTop: v3Space.lg },
  card: { borderRadius: v3Radius.card, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: v3Palette.surface, boxShadow: v3Shadow.card },
  photoBox: { backgroundColor: v3Palette.page },
  photo: { backgroundColor: v3Palette.page },
  pill: {
    position: 'absolute',
    left: v3Space.md,
    top: v3Space.md,
    paddingHorizontal: v3Space.md,
    height: 32,
    justifyContent: 'center',
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.surface,
  },
  pillText: { ...v3Type.label, color: v3Palette.ink },
  cardBody: { gap: v3Space.sm, padding: v3Space.xl },
  title: { ...v3Type.title, color: v3Palette.ink },
  meta: { flexDirection: 'row', alignItems: 'center', gap: v3Space.sm },
  metaText: { ...v3Type.label, color: v3Palette.inkMuted, flexShrink: 1 },
  body: { ...v3Type.body, color: v3Palette.ink },
});
