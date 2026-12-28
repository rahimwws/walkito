import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { useIsFocused } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseEquipment } from '@/entities/program';
import { stopHeld, usePerson } from '@/entities/programme';
import { askForPlans, clearBrowsingLapsed, playerAllowed, useEntitled, useLookingAround, useSessionsLocked } from '@/entities/purchase';
import { markPlayerOpen } from '@/entities/session';
import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { setSoundPrefs } from '@/shared/lib/sound';
import { useColorScheme } from '@/shared/lib/theme';
import { ModalStatusBar } from '@/shared/ui/root-modal';

import { useSessionRun, type SessionViewProps } from '../model/use-session-run';
import { Coach } from './player/coach';
import { DayOneIntro } from './player/day-one-intro';
import { Done } from './player/done';
import { Rest } from './player/rest';
import { Capsule, RoundButton, SIDE, TITLE_SCALE, ink } from './player/kit';
import { CantDoSheet, InfoSheet, MenuSheet, PainRuleSheet, RestCareSheet } from './player/sheets';

export type { PlaylistStep, SessionLeft, SessionOutcome, SessionViewProps } from '../model/use-session-run';

/** The row Close, the position, Sound and More sit in. */
const HEADER = 60;
/**
 * The one gate on starting a session: closed to somebody whose paid access
 * ran out ("Not now" on the expiry screen) unless the run is free, and to
 * somebody looking around except on Day 1 and the routine that is open to
 * everybody (`everyone`: the first steps). A wrapper rather than an early
 * return inside the player, which is a few dozen hooks deep.
 */
export function SessionView(props: SessionViewProps) {
  const lapsedLock = useSessionsLocked();
  const looking = useLookingAround();
  const person = usePerson();
  const open = looking ? props.dayOne === true || props.everyone === true : !lapsedLock || props.free === true || props.everyone === true;
  const entitled = useEntitled();
  if (person) {
    if (playerAllowed({ held: stopHeld(person), entitled, sample: !!props.sample })) return <SessionRun {...props} />;
  } else if (open) return <SessionRun {...props} />;
  return <SessionLocked onBack={props.onBack} looking={looking} />;
}

/** The player's sheet slides away before the plans present over Home. */
const PLANS_AFTER_BACK_MS = 520;

function SessionLocked({ onBack, looking }: { onBack: () => void; looking: boolean }) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const reopen = () => {
    if (looking) {
      onBack();
      setTimeout(() => askForPlans('player'), PLANS_AFTER_BACK_MS);
      return;
    }
    // Not a navigation call: clearing the flag mounts the expiry screen.
    clearBrowsingLapsed();
  };
  return (
    <View style={[styles.locked, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.header}>
        <RoundButton icon={Cancel01Icon} size={44} label={t('common.back')} onPress={onBack} />
      </View>
      <View style={styles.lockedMiddle}>
        <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.lockedTitle}>
          {t(looking ? 'widgets.sessionLookingTitle' : 'widgets.sessionLockedTitle')}
        </Text>
        <Text style={styles.lockedBody}>{t(looking ? 'widgets.sessionLookingBody' : 'widgets.sessionLockedBody')}</Text>
      </View>
      <Capsule label={t(looking ? 'widgets.sessionLookingCta' : 'widgets.sessionLockedCta')} onPress={reopen} />
    </View>
  );
}

function SessionRun(props: SessionViewProps) {
  useLayoutEffect(markPlayerOpen, []);
  const { day, onBack, moves: override, title, onFinish, feedback = true } = props;
  const run = useSessionRun(props);
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  /** A pageSheet's frame can be window-sized and start below the top of the screen, so its bottom edge lies past the display. */
  const [cut, setCut] = useState(0);
  const measure = () =>
    rootRef.current?.measureInWindow((_x: number, y: number, _w: number, h: number) => {
      const past = Math.max(0, Math.round(y + h - height));
      setCut((before) => (before === past ? before : past));
    });
  const floor = Math.max(insets.bottom, 24) + cut;
  const [menuOpen, setMenuOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let initial = true;
    const state = AppState.addEventListener('change', (value) => setForeground(value === 'active'));
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      initial = false;
      setReduced(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (initial) setReduced(enabled);
    }).catch(() => {});
    return () => {
      initial = false;
      state.remove();
      motion.remove();
    };
  }, []);
  const active = focused && foreground && !menuOpen && !run.askingClose && !run.resting && !run.askingCantDo && !run.ruleOpen && !run.celebrating;
  const { current, finished } = run;
  const betweenMoves = run.breakSegment?.kind === 'rest' && run.breakSegment.betweenMoves && !run.counting;
  const intro = run.ruleOpen && props.dayOne === true;
  const exerciseId = current?.exercise?.id ?? null;
  const [frame, setFrame] = useState({ w: width, h: height });
  const available = frame.h - floor;
  const ask = (open: () => void) => {
    run.pauseForQuestion();
    open();
  };

  return (
    <View ref={rootRef} onLayout={({ nativeEvent: { layout } }) => {
      setFrame({ w: layout.width, h: layout.height });
      measure();
    }} style={styles.root}>
      <ModalStatusBar style={(intro || betweenMoves || run.celebrating) && scheme === 'light' ? 'dark' : 'light'} />
      <View
        style={styles.controls}
        pointerEvents={run.resting || run.celebrating ? 'none' : 'auto'}
        accessibilityElementsHidden={run.resting || run.celebrating}
        importantForAccessibility={run.resting || run.celebrating ? 'no-hide-descendants' : 'auto'}>
        {betweenMoves ? (
          <Rest
            segment={run.breakSegment}
            id={`move:${run.step}`}
            secondsLeft={run.remaining}
            progress={run.progress}
            moveMs={run.moveMs}
            running={run.running}
            playing={run.playing}
            move={run.nextMove}
            exerciseId={run.plan[run.step + 1]?.exercise?.id ?? null}
            top={insets.top}
            bottom={floor}
            onSkip={run.skipSegment}
            onPause={run.pauseByHand}
            onResume={() => run.setPlaying(true)}
            onPain={run.stopForRest}
            onClose={run.askClose}
            question={run.question}
            answer={run.answer}
          />
        ) : <Coach
          run={run}
          active={active && !infoOpen}
          hideArt={infoOpen || run.askingClose}
          reduced={reduced || infoOpen}
          width={frame.w}
          available={available}
          floor={floor}
          isNew={props.playlist?.[run.step]?.isNew === true}
          onInfo={() => ask(() => setInfoOpen(true))}
          onPain={run.stopForRest}
          onClose={run.askClose}
          onMenu={() => ask(() => setMenuOpen(true))}
        />}
      </View>

      <MenuSheet
        visible={menuOpen}
        onClose={() => { setMenuOpen(false); run.resumeAfterQuestion(); }}
        soundOn={run.sound.tempo}
        onSound={() => setSoundPrefs({ tempo: !run.sound.tempo })}
        onReplay={run.canReplay ? () => { setMenuOpen(false); run.replayInstruction(); } : null}
        onBack={run.step > 0 ? () => { setMenuOpen(false); run.stepBack(); } : null}
        onRule={() => {
          setMenuOpen(false);
          run.setRuleOpen(true);
        }}
        onPain={
          finished || current?.exercise == null
            ? null
            : () => {
                setMenuOpen(false);
                run.stopForRest();
              }
        }
        onCantDo={
          finished || current?.exercise == null
            ? null
            : () => {
                setMenuOpen(false);
                run.setAskingCantDo(true);
              }
        }
      />

      <InfoSheet
        visible={infoOpen}
        active={active}
        reduced={reduced}
        width={frame.w}
        exerciseId={exerciseId}
        side={run.artworkSide}
        onClose={() => {
          setInfoOpen(false);
          run.resumeAfterQuestion();
        }}
      />

      <CantDoSheet
        visible={run.askingCantDo}
        equipment={exerciseEquipment(exerciseId ?? '')}
        onPick={run.reportCantDo}
        onCancel={() => {
          run.setAskingCantDo(false);
          run.resumeAfterQuestion();
        }}
      />

      <RestCareSheet
        visible={run.resting}
        onFinish={run.finishRest}
        exerciseId={exerciseId}
        pausedAt={`${Math.floor(run.remaining / 60)}:${String(run.remaining % 60).padStart(2, '0')}`}
      />

      <PainRuleSheet visible={run.ruleOpen && props.dayOne !== true} onClose={run.closeRule} />
      <DayOneIntro
        visible={intro}
        title={props.sample ? title : undefined}
        width={frame.w}
        side={run.artworkSide}
        sideText={run.sideText}
        moves={props.playlist ?? []}
        onBegin={run.closeRule}
        onClose={() => onBack({ move: 0, via: 'intro' })}
      />

      <Done
        visible={run.celebrating}
        strength={{ question: run.question, answer: run.answer, changes: run.changes }}
        partial={run.skipped.length > 0}
        moves={run.completedPlan.length}
        exerciseIds={run.completedPlan.flatMap((entry) => (entry.exercise?.id != null ? [entry.exercise.id] : []))}
        sets={run.completedPlan.reduce((sum, entry) => sum + (entry.timeline?.find((segment) => segment.kind === 'work')?.sets ?? 1), 0)}
        minutes={run.doseMinutes}
        dayNumber={override == null && (title == null || props.dayOne === true) ? day.day : null}
        feedback={feedback}
        dayOne={props.dayOne === true}
        startedAt={run.startedAt.current.getTime()}
        onClose={() => {
          // Once: Close can land twice while the screen fades.
          if (run.closedDone.current) return;
          run.closedDone.current = true;
          run.setCelebrating(false);
          if (onFinish != null) onFinish({ skipped: run.skipped, early: false });
          else onBack();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  controls: { flex: 1 },
  header: {
    minHeight: HEADER,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  headerRight: { flexDirection: 'row', gap: 8 },
  position: {
    flex: 1,
    marginLeft: 52,
    justifyContent: 'center',
  },
  positionTitle: { ...fonts.semibold(17), color: colors.text, textAlign: 'center' },
  locked: { flex: 1, backgroundColor: ink.page, paddingHorizontal: SIDE },
  lockedMiddle: { flex: 1, justifyContent: 'center', gap: 12 },
  lockedTitle: { ...fonts.heavy(32, -0.6), color: ink.text },
  lockedBody: { ...fonts.regular(19), color: ink.grey },
});
