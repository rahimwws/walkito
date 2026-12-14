import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Backward01Icon from '@hugeicons/core-free-icons/Backward01Icon';
import BandageIcon from '@hugeicons/core-free-icons/BandageIcon';
import BlockedIcon from '@hugeicons/core-free-icons/BlockedIcon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Flag02Icon from '@hugeicons/core-free-icons/Flag02Icon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import MoreHorizontalIcon from '@hugeicons/core-free-icons/MoreHorizontalIcon';
import NextIcon from '@hugeicons/core-free-icons/NextIcon';
import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';
import VolumeOffIcon from '@hugeicons/core-free-icons/VolumeOffIcon';
import * as Haptics from 'expo-haptics';
import { useRef, useState, type ComponentRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { planMeta } from '@/entities/program';
import { askForPlans, clearBrowsingLapsed, useLookingAround, useSessionsLocked } from '@/entities/purchase';
import { CHROME_MAX_FONT_SCALE, bitepal, colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { setSoundPrefs } from '@/shared/lib/sound';
import { StepStage } from '@/shared/ui/step-photos';

import { useSessionRun, type SessionViewProps } from '../model/use-session-run';
import { CountIn } from './player/count-in';
import { Done } from './player/done';
import {
  Capsule,
  ChipButton,
  MoveCircle,
  NUMERAL_SCALE,
  RoundButton,
  SIDE,
  Segments,
  TITLE_SCALE,
  cardStyle,
  ink,
  moveColor,
} from './player/kit';
import { Rest } from './player/rest';
import { DayOneIntro } from './player/day-one-intro';
import { CantDoSheet, InfoSheet, MenuSheet, PainRuleSheet, PainSheet } from './player/sheets';
import { CountdownRing } from './test-day/countdown-ring';

export type { PlaylistStep, SessionLeft, SessionOutcome, SessionViewProps } from '../model/use-session-run';

/** The row Close, the position, Sound and More sit in. */
const HEADER = 60;
const TOP = HEADER + 1;
const NUMERAL = 64;
/** The ring on the timer card, BitePal's END button: fills as the move runs,
 * and finishes the set or the move on a tap. */
const END_RING = 84;
/** The step photographs' shape, width over height. */
const PHOTO_SHAPE = 4 / 3;

/** "00:42", as BitePal's timer reads. */
function clock(seconds: number): string {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}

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
  const open = looking ? props.dayOne === true || props.everyone === true : !lapsedLock || props.free === true || props.everyone === true;
  if (open) return <SessionRun {...props} />;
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

/**
 * One session, playing, copied from Bend's player: the moves as segments at
 * the top centre between a round close and round Sound and More buttons; the
 * clip in a circle on the move's pastel disc; the move's name with an (i) for
 * how to do it; the time, or the rep count with its total small after it,
 * large; the sets as segments under it; the next move as a chip with its
 * picture; and the transport row of back, a big round pause and skip. "It
 * hurts" and "Can't do this" stay as labelled chips under it; the rest lives
 * behind More. Everything the session does lives in useSessionRun.
 */
function SessionRun(props: SessionViewProps) {
  const { day, onBack, moves: override, title, onFinish, feedback = true } = props;
  const run = useSessionRun(props);
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const large = fontScale > 1.6;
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
  const {
    current,
    finished,
    ctaState,
    progress,
    step,
    moveCount,
    move,
    last,
    reading,
    remaining,
    repCount,
  } = run;

  const center =
    ctaState === 'running'
      ? { label: t('player.cta.pause'), icon: PauseIcon, onPress: run.pauseByHand }
      : ctaState === 'paused'
        ? { label: t('player.cta.resume'), icon: PlayIcon, onPress: run.resumeByHand }
        : ctaState === 'ready'
          ? {
              label: last ? t('widgets.sessionFinish') : t('widgets.sessionContinue'),
              icon: last ? Tick02Icon : NextIcon,
              onPress: () => {
                run.setPlaying(true);
                run.advance();
              },
            }
          : {
              label: t('player.cta.done'),
              icon: Tick02Icon,
              onPress: () => {
                if (!run.closedDone.current) run.setCelebrating(true);
              },
            };

  const numeral = repCount != null ? String(repCount.rep) : clock(remaining);
  const work = !finished && reading?.segment.kind === 'work' ? reading.segment : null;
  /** What to do this second and which foot, as one plain line: "Hold · Right foot". */
  const nowLine = [run.pill?.label, run.sideNow == null ? null : t(run.sideNow === 'left' ? 'widgets.sideLeft' : 'widgets.sideRight')]
    .filter((part): part is string => part != null)
    .join(' · ');
  const index = step + 1;
  const exerciseId = current?.exercise?.id ?? null;
  const color = moveColor(exerciseId);
  const nextId = run.plan[step + 1]?.exercise?.id ?? null;

  const photoW = Math.round(Math.min(width - 2 * (SIDE - 4) - 40, height * (large ? 0.14 : 0.21) * PHOTO_SHAPE, 420));
  const photographed = run.steps.length > 0;

  const ask = (open: () => void) => {
    run.pauseForQuestion();
    open();
  };

  return (
    <View ref={rootRef} onLayout={measure} style={styles.root}>
      <View style={styles.header}>
        <RoundButton icon={Cancel01Icon} size={44} label={t('player.close.a11y')} onPress={run.askClose} />
        {moveCount > 1 ? (
          <View
            style={styles.position}
            accessible
            accessibilityRole="header"
            accessibilityLabel={t('widgets.sessionPositionLong', { index, total: moveCount })}>
            <Segments total={moveCount} done={finished ? moveCount : step} color={bitepal.selected} height={6} />
          </View>
        ) : (
          <Text
            accessibilityRole="header"
            style={[styles.position, styles.positionTitle]}
            numberOfLines={1}
            maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
            {title ?? ''}
          </Text>
        )}
        <View style={styles.headerRight}>
          <RoundButton
            icon={run.sound.tempo ? VolumeHighIcon : VolumeOffIcon}
            size={44}
            label={run.sound.tempo ? t('player.tempo.on') : t('player.tempo.off')}
            onPress={() => setSoundPrefs({ tempo: !run.sound.tempo })}
          />
          <RoundButton icon={MoreHorizontalIcon} size={44} label={t('player.more.a11y')} onPress={() => setMenuOpen(true)} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={styles.moveCard}>
          {photographed ? (
            <StepStage
              exerciseId={exerciseId ?? ''}
              index={run.stepIndex}
              onSelect={run.selectStep}
              width={photoW}
              mirrored={run.mirrored}
            />
          ) : (
            <MoveCircle exerciseId={exerciseId} size={Math.round(photoW / 2)} style={styles.disc} />
          )}

          {(run.carryOn || run.swapNote != null) && (
            <Text style={styles.note} accessibilityLiveRegion="polite">
              {run.carryOn ? t('widgets.painCarryOn') : run.swapNote}
            </Text>
          )}
          {!finished && props.playlist?.[step]?.isNew === true && (
            <View style={styles.newTag}>
              <Text style={styles.newTagText}>{t('player.newToday')}</Text>
            </View>
          )}
          <View style={styles.nameRow}>
            <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityLabel={run.spokenMove} style={styles.name}>
              {move}
            </Text>
            {!finished && current?.exercise != null && (
              <RoundButton
                icon={InformationCircleIcon}
                tone="well"
                size={36}
                iconSize={20}
                label={t('player.sheet.stepsTitle')}
                onPress={() => ask(() => setInfoOpen(true))}
              />
            )}
          </View>
          {nowLine.length > 0 && !finished && (
            <View style={styles.pill}>
              <Text style={styles.pillText} accessibilityLiveRegion="polite">
                {nowLine}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.timerCard, run.breakSegment != null && styles.hidden]}>
          <View style={[styles.timerTop, large && styles.timerTopStacked]}>
            <View
              style={styles.timerFigure}
              accessible
              accessibilityRole="timer"
              accessibilityLabel={
                (repCount != null ? t('player.line.plain', repCount) : t('session.secondsLeftA11y', { count: remaining })) +
                (run.counter != null ? ', ' + run.counter.spoken : '')
              }>
              <Text
                maxFontSizeMultiplier={NUMERAL_SCALE}
                style={[styles.numeral, ctaState === 'paused' && styles.dim]}
                numberOfLines={1}
                adjustsFontSizeToFit>
                {numeral}
                {repCount != null && <Text style={styles.numeralUnit}>{'/' + repCount.reps}</Text>}
              </Text>
              {work != null && work.sets > 1 && (
                <Segments total={work.sets} done={work.set - 1} color={color} style={styles.sets} />
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('player.cta.setDone')}
              disabled={finished}
              onPress={() => {
                void Haptics.selectionAsync();
                if (run.showSetDone) run.skipSegment();
                else run.finishMove();
              }}
              hitSlop={6}
              style={({ pressed }) => [finished && styles.off, pressed && styles.pressed]}>
              <CountdownRing size={END_RING} stroke={7} left={progress} tone={{ fill: color, track: bitepal.track }}>
                <View style={styles.endWell}>
                  <HugeiconsIcon icon={Tick02Icon} size={26} color={ink.text} strokeWidth={2.4} />
                </View>
              </CountdownRing>
            </Pressable>
          </View>

          {!finished && (
            <View
              style={styles.next}
              accessible
              accessibilityLabel={run.nextMove != null ? t('player.nextA11y', { name: run.nextMove }) : t('player.card.lastMove')}>
              <HugeiconsIcon icon={run.nextMove != null ? ArrowRight01Icon : Flag02Icon} size={22} color={ink.grey} strokeWidth={2.2} />
              {run.nextMove != null && <MoveCircle exerciseId={nextId} size={36} />}
              <Text style={styles.nextName} numberOfLines={1}>
                {run.nextMove ?? t('player.card.lastMove')}
              </Text>
            </View>
          )}
          {!finished && (current?.addWeight === true || run.loadNote != null) && (
            <Text style={styles.load}>{current?.addWeight === true ? t('player.load.backpack') : run.loadNote}</Text>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: floor }]}>
        <View style={styles.transport}>
          <RoundButton
            icon={Backward01Icon}
            size={64}
            iconSize={26}
            label={t('player.cta.backA11y')}
            onPress={run.stepBack}
            disabled={finished}
          />
          <RoundButton icon={center.icon} tone="ink" size={84} iconSize={34} label={center.label} onPress={center.onPress} />
          <RoundButton
            icon={NextIcon}
            size={64}
            iconSize={26}
            label={t('player.cta.skipA11y')}
            hint={t('player.skip.hint')}
            onPress={run.skipMove}
            disabled={finished}
          />
        </View>

        {!finished && current?.exercise != null && (
          <View style={styles.asides}>
            <ChipButton icon={BandageIcon} label={t('widgets.painButton')} onPress={() => ask(() => run.setAskingPain(true))} />
            <ChipButton icon={BlockedIcon} label={t('player.cantDo.button')} onPress={() => ask(() => run.setAskingCantDo(true))} />
          </View>
        )}
      </View>

      <CountIn
        from={finished ? null : run.countFrom}
        eyebrow={run.countNext ? t('player.countIn.nextUp') : t('player.countIn.getReady')}
        title={move ?? ''}
        exerciseId={exerciseId}
        top={TOP}
        bottom={floor}
        onDone={() => run.setCountFrom(null)}
      />

      <Rest
        segment={run.breakSegment}
        id={run.breakSegment == null ? null : step + ':' + (reading?.index ?? 0)}
        secondsLeft={reading?.secondsLeft ?? 0}
        progress={progress}
        moveMs={run.moveMs}
        running={run.running}
        playing={run.playing}
        move={move ?? ''}
        exerciseId={exerciseId}
        top={TOP}
        bottom={floor}
        onSkip={run.skipSegment}
        onPause={run.pauseByHand}
        onResume={() => {
          void Haptics.selectionAsync();
          run.setPlaying(true);
        }}
      />

      <MenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        soundOn={run.sound.tempo}
        onSound={() => setSoundPrefs({ tempo: !run.sound.tempo })}
        onReplay={run.canReplay ? run.replayInstruction : null}
        onRule={() => {
          setMenuOpen(false);
          ask(() => run.setRuleOpen(true));
        }}
        onPain={
          finished || current?.exercise == null
            ? null
            : () => {
                setMenuOpen(false);
                ask(() => run.setAskingPain(true));
              }
        }
        onCantDo={
          finished || current?.exercise == null
            ? null
            : () => {
                setMenuOpen(false);
                ask(() => run.setAskingCantDo(true));
              }
        }
      />

      <InfoSheet
        visible={infoOpen}
        exerciseId={exerciseId}
        onClose={() => {
          setInfoOpen(false);
          run.resumeAfterPain();
        }}
      />

      <PainSheet
        visible={run.askingPain}
        onPick={run.reportPain}
        onCancel={() => {
          run.setAskingPain(false);
          run.resumeAfterPain();
        }}
      />

      <CantDoSheet
        visible={run.askingCantDo}
        equipment={planMeta(exerciseId ?? '')?.equipment ?? []}
        onPick={run.reportCantDo}
        onCancel={() => {
          run.setAskingCantDo(false);
          run.resumeAfterPain();
        }}
      />

      <PainRuleSheet visible={run.ruleOpen && props.dayOne !== true} onClose={run.closeRule} />
      <DayOneIntro
        visible={run.ruleOpen && props.dayOne === true}
        moves={props.playlist ?? []}
        onBegin={run.closeRule}
        onClose={() => onBack({ move: 0, via: 'intro' })}
      />

      <Done
        visible={run.celebrating}
        early={run.endedEarly}
        moves={moveCount}
        sets={run.plan.reduce((sum, entry) => sum + (entry.timeline?.find((segment) => segment.kind === 'work')?.sets ?? 1), 0)}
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
          if (onFinish != null) onFinish({ skipped: run.skipped, early: run.endedEarly });
          else onBack();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ink.page },
  hidden: { opacity: 0 },
  dim: { color: colors.text3 },
  pressed: { opacity: 0.55 },
  off: { opacity: 0.35 },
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
  positionTitle: { ...fonts.heavy(19), color: ink.text, textAlign: 'center' },
  scroll: { flex: 1 },
  body: { flexGrow: 1, paddingTop: 8, paddingBottom: 12, paddingHorizontal: SIDE - 4, gap: 12 },
  moveCard: { ...cardStyle, alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 18, gap: 6 },
  disc: { alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  note: { ...fonts.regular(17), color: ink.grey, textAlign: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8 },
  name: { ...fonts.heavy(26, -0.4), color: ink.text, textAlign: 'center', flexShrink: 1 },
  pill: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: bitepal.selectedSoft,
  },
  pillText: { ...fonts.semibold(17), color: bitepal.selected, textAlign: 'center' },
  newTag: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: bitepal.selectedSoft },
  newTagText: { ...fonts.semibold(17), color: bitepal.selected },
  timerCard: { ...cardStyle, padding: 20, gap: 12 },
  timerTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  timerTopStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  timerFigure: { flex: 1, alignSelf: 'stretch' },
  numeral: {
    ...fonts.heavy(NUMERAL, -1.5),
    lineHeight: NUMERAL * 1.15,
    color: ink.text,
    fontVariant: ['tabular-nums'],
  },
  numeralUnit: { ...fonts.heavy(28, -0.5), color: ink.label },
  sets: { marginTop: 8, maxWidth: 160 },
  endWell: {
    width: END_RING - 26,
    height: END_RING - 26,
    borderRadius: (END_RING - 26) / 2,
    backgroundColor: bitepal.well,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingLeft: 12,
    paddingRight: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: bitepal.well,
  },
  nextName: { ...fonts.bold(17), color: ink.text, flexShrink: 1 },
  load: { ...fonts.regular(17), color: ink.grey },
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingTop: 8,
  },
  footer: { paddingHorizontal: SIDE - 4, paddingTop: 8, gap: 12 },
  asides: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  locked: { flex: 1, backgroundColor: ink.page, paddingHorizontal: SIDE },
  lockedMiddle: { flex: 1, justifyContent: 'center', gap: 12 },
  lockedTitle: { ...fonts.heavy(32, -0.6), color: ink.text },
  lockedBody: { ...fonts.regular(19), color: ink.grey },
});
