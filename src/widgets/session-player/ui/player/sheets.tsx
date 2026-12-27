import AlertCircleIcon from '@hugeicons/core-free-icons/AlertCircleIcon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Backward01Icon from '@hugeicons/core-free-icons/Backward01Icon';
import InformationCircleIcon from '@hugeicons/core-free-icons/InformationCircleIcon';
import RepeatIcon from '@hugeicons/core-free-icons/RepeatIcon';
import UnavailableIcon from '@hugeicons/core-free-icons/UnavailableIcon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';
import VolumeOffIcon from '@hugeicons/core-free-icons/VolumeOffIcon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { EXERCISES_BY_ID, IN_SESSION_STOP_PAIN, exerciseById, type CantDoReason, type Equipment } from '@/entities/program';
import { isPilot, TechniquePreview } from '@/features/technique';
import { colors, fonts, stepsFor, themed } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { guideFor } from '@/shared/ui/exercise-guide';
import { MotionStage, type Target } from '@/shared/ui/motion-stage';
import { SIDE, SlabButton } from '@/shared/ui/ref-kit';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';

import { COUNT_IN_TICK_MS } from '../../model/count-in';
import { GUTTER, Rule, TITLE_SCALE, TextAction, dawnType } from './dawn-parts';

const IN_MS = 300;
const OUT_MS = 200;
const RISE = 40;

/**
 * A plain sheet on the page colour from the bottom over a dimmed player. Drawn inside the
 * player rather than as a Modal: the player already runs in a presented
 * sheet, and a Modal nested in one does not reliably present on iOS.
 */
function Sheet({
  visible,
  onClose,
  children,
  footer,
  bleed = false,
  floating = false,
}: {
  visible: boolean;
  onClose?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** The first child runs to the sheet's top edge and sides. */
  bleed?: boolean;
  /** A card inset from the edges, as Alan's, rather than a sheet from the bottom. */
  floating?: boolean;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(false);
  const shown = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      const frame = requestAnimationFrame(() => {
        shown.value = withTiming(1, { duration: IN_MS, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
      });
      return () => cancelAnimationFrame(frame);
    }
    shown.value = withTiming(
      0,
      { duration: OUT_MS, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.System },
      (finished) => {
        if (finished) runOnJS(setMounted)(false);
      },
    );
    return undefined;
  }, [visible, shown]);

  const dim = useAnimatedStyle(() => ({ opacity: shown.value }));
  const card = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: (1 - shown.value) * RISE }],
  }));

  if (!mounted) return null;

  return (
    <View style={styles.host} pointerEvents={visible ? 'box-none' : 'none'} {...REPLAY_MASK}>
      <Animated.View style={[styles.fill, styles.dim, dim]} pointerEvents="none" />
      {onClose != null && (
        <Pressable accessibilityRole="button" accessibilityLabel={t('widgets.painClose')} style={styles.fill} onPress={onClose} />
      )}
      <Animated.View
        style={[styles.card, floating ? [styles.floating, { bottom: Math.max(insets.bottom, 16) }] : { paddingBottom: Math.max(insets.bottom, 16) }, card]}
        accessibilityViewIsModal>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={[styles.cardBody, bleed && styles.cardBleed, floating && styles.floatingBody]}>
          {children}
        </ScrollView>
        {footer != null && <View style={[styles.footer, floating && styles.floatingFooter]}>{footer}</View>}
      </Animated.View>
    </View>
  );
}

/**
 * "It hurts": Alan's card over the paused player. Stop here, the one safety
 * sentence, the move it stopped on, and Finish and rest.
 */
export function RestCareSheet({ visible, onFinish, exerciseId, pausedAt }: { visible: boolean; onFinish: () => void; exerciseId: string | null; pausedAt: string }) {
  const t = useT();
  const exercise = exerciseId != null && EXERCISES_BY_ID[exerciseId] != null ? exerciseById(exerciseId) : null;
  return (
    <Sheet visible={visible} floating footer={<SlabButton label={t('restCare.finish')} onPress={onFinish} style={styles.cardButton} />}>
      <Text style={styles.stopTitle} maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" accessibilityLiveRegion="assertive">
        {t('restCare.stop')}
      </Text>
      <Text style={styles.stopLine}>{t('relief.stop.line')}</Text>
      {exercise != null && (
        <View style={styles.stopMove}>
          <ExerciseThumbnail exerciseId={exercise.id} width={56} />
          <View style={styles.stopMoveText}>
            <Text style={styles.stopMoveTitle} numberOfLines={1}>{exercise.title}</Text>
            <Text style={styles.stopMoveMeta}>{t('relief.stop.paused', { time: pausedAt })}</Text>
          </View>
        </View>
      )}
    </Sheet>
  );
}

const SCORES = [
  [0, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10],
] as const;

/**
 * "It hurts", 0 to 10. A tap only picks; the line under the numbers then says
 * what that number does, and the button is named for exactly that. No colour
 * on a pain score.
 */
export function PainSheet({
  visible,
  onPick,
  onCancel,
  after = false,
}: {
  visible: boolean;
  onPick: (score: number) => void;
  onCancel: () => void;
  /** Asked after the session: the outcomes speak about the next one. */
  after?: boolean;
}) {
  const t = useT();
  const [score, setScore] = useState<number | null>(null);
  useEffect(() => {
    if (visible) setScore(null);
  }, [visible]);
  const stops = score != null && score >= IN_SESSION_STOP_PAIN;

  return (
    <Sheet visible={visible} onClose={onCancel}>
      <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
        {t('widgets.painTitle')}
      </Text>
      <View style={styles.scores} accessibilityRole="radiogroup">
        {SCORES.map((row, r) => (
          <View key={r} style={styles.scoreRow}>
            {row.map((value) => {
              const on = score === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={String(value)}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setScore(value);
                  }}
                  style={({ pressed }) => [styles.score, on && styles.scoreOn, pressed && styles.pressed]}>
                  <Text style={[styles.scoreText, on && styles.scoreTextOn]}>{value}</Text>
                </Pressable>
              );
            })}
            {row.length < SCORES[0].length && <View style={styles.spacer} />}
          </View>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.body}>
        {score == null
          ? t('widgets.painPick')
          : after
            ? stops
              ? t('player.afterPain.highHint')
              : t('player.afterPain.lowHint')
            : stops
              ? t('widgets.painHighHint')
              : t('widgets.painLowHint')}
      </Text>
      <Action
        label={after ? t('player.afterPain.save') : stops ? t('widgets.painEnd') : t('widgets.painResume')}
        disabled={score == null}
        onPress={() => {
          if (score != null) onPick(score);
        }}
      />
      <TextAction label={t('widgets.painCancel')} quiet onPress={onCancel} />
    </Sheet>
  );
}

const REASONS: readonly { reason: CantDoReason; label: Key; needs: Equipment | null }[] = [
  { reason: 'no_step', label: 'player.cantDo.noStep', needs: 'step' },
  { reason: 'no_band', label: 'player.cantDo.noBand', needs: 'band' },
  { reason: 'no_towel', label: 'player.cantDo.noTowel', needs: 'towel' },
  { reason: 'no_pillow', label: 'player.cantDo.noPillow', needs: 'pillow' },
  { reason: 'no_ball', label: 'player.cantDo.noBall', needs: 'ball' },
  { reason: 'hurts', label: 'player.cantDo.hurts', needs: null },
];

/** The reasons "Can't do this" offers: only the kit this move uses, and "It hurts" always. */
export function reasonsFor(equipment: readonly Equipment[]) {
  return REASONS.filter((entry) => entry.needs == null || equipment.includes(entry.needs));
}

/** "Can't do this": the reasons as plain rows. */
export function CantDoSheet({
  visible,
  equipment,
  onPick,
  onCancel,
}: {
  visible: boolean;
  equipment: readonly Equipment[];
  onPick: (reason: CantDoReason) => void;
  onCancel: () => void;
}) {
  const t = useT();
  return (
    <Sheet visible={visible} onClose={onCancel}>
      <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
        {t('player.cantDo.title')}
      </Text>
      {equipment.length > 0 && <Text style={styles.body}>{t('restCare.equipment')}</Text>}
      <ReasonRows equipment={equipment} onPick={onPick} />
      <TextAction label={t('widgets.painCancel')} quiet onPress={onCancel} />
    </Sheet>
  );
}

/** The reasons as rows with hairlines between, shared with the exercise sheet. */
export function ReasonRows({
  equipment,
  onPick,
}: {
  equipment: readonly Equipment[];
  onPick: (reason: CantDoReason) => void;
}) {
  const t = useT();
  return (
    <View style={styles.rows}>
      {reasonsFor(equipment).map((entry) => (
        <View key={entry.reason}>
          <Rule />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (entry.reason !== 'hurts') void Haptics.selectionAsync();
              onPick(entry.reason);
            }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Text style={styles.rowText}>{t(entry.label)}</Text>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={2} />
          </Pressable>
        </View>
      ))}
      <Rule />
    </View>
  );
}

/** A row of the More sheet: a glyph and what it does. */
function MenuRow({ icon, label, onPress, quiet }: { icon: IconSvgElement; label: string; onPress: () => void; quiet: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        if (!quiet) void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
      <HugeiconsIcon icon={icon} size={24} color={colors.text} strokeWidth={1.8} />
      <Text style={styles.menuText}>{label}</Text>
      <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={2} />
    </Pressable>
  );
}

/**
 * The player's More: what it does besides playing, as plain rows with hairlines between.
 * Sound, the instruction again, the pain rule, and
 * the two ways out of a move. A row left null is not offered.
 */
export function MenuSheet({
  visible,
  onClose,
  soundOn,
  onSound,
  onReplay,
  onBack,
  onRule,
  onPain,
  onCantDo,
}: {
  visible: boolean;
  onClose: () => void;
  soundOn: boolean;
  onSound: () => void;
  onReplay: (() => void) | null;
  onBack?: (() => void) | null;
  onRule: () => void;
  onPain: (() => void) | null;
  onCantDo: (() => void) | null;
}) {
  const t = useT();
  const rows: { key: string; icon: IconSvgElement; label: string; onPress: () => void }[] = [
    { key: 'sound', icon: soundOn ? VolumeHighIcon : VolumeOffIcon, label: soundOn ? t('player.tempo.on') : t('player.tempo.off'), onPress: onSound },
  ];
  if (onReplay != null) rows.push({ key: 'replay', icon: RepeatIcon, label: t('player.voice.replay'), onPress: onReplay });
  if (onBack != null) rows.push({ key: 'previous', icon: Backward01Icon, label: t('player.cta.backA11y'), onPress: onBack });
  rows.push({ key: 'rule', icon: InformationCircleIcon, label: t('player.painRule.title'), onPress: onRule });
  if (onPain != null) rows.push({ key: 'pain', icon: AlertCircleIcon, label: t('widgets.painButton'), onPress: onPain });
  if (onCantDo != null) rows.push({ key: 'cant', icon: UnavailableIcon, label: t('player.cantDo.button'), onPress: onCantDo });
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View>
        {rows.map((row, index) => (
          <View key={row.key}>
            {index > 0 && <Rule style={styles.menuRule} />}
            <MenuRow icon={row.icon} label={row.label} onPress={row.onPress} quiet={row.key === 'pain'} />
          </View>
        ))}
      </View>
      <TextAction label={t('common.close')} quiet onPress={onClose} />
    </Sheet>
  );
}

/** The cue as numbered steps: the catalogue writes it as short sentences, each one thing to do. */
export function stepsOf(cue: string): string[] {
  return cue
    .split(/(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** The steps as an unboxed timeline: a filled marker on a hairline, then the line. */
export function StepList({ steps }: { steps: readonly string[] }) {
  return (
    <View style={styles.steps}>
      {steps.map((step, index) => (
        <View key={index} style={styles.step} accessible accessibilityLabel={index + 1 + '. ' + step}>
          <View style={styles.stepRail}>
            <View style={styles.stepDot} />
            {index < steps.length - 1 && <View style={styles.stepLine} />}
          </View>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}
    </View>
  );
}

export function InfoSheet({ visible, active, reduced, exerciseId, width, side, onClose }: {
  visible: boolean;
  active: boolean;
  reduced: boolean;
  exerciseId: string | null;
  side: Target;
  width: number;
  onClose: () => void;
}) {
  const t = useT();
  const progress = useSharedValue(0);
  const pass = useSharedValue(0);
  const sequence = useRef(0);
  const [{ demo, position }, setReplay] = useState<{ demo: number | null; position: number }>({ demo: null, position: 0 });
  const steps = stepsFor(exerciseId ?? '');
  const count = steps?.length ?? 0;
  const technique = !!guideFor(exerciseId ?? '') || isPilot(exerciseId ?? '');
  const illustrated = steps != null && steps.some((step) => step.image != null) && !technique;
  const index = Math.max(0, Math.min(position, count - 1));
  const replaying = visible && demo != null && !reduced;
  const replay = () => {
    setReplay({ demo: ++sequence.current, position: 0 });
  };
  useEffect(() => {
    setReplay({ demo: visible && illustrated && !reduced ? ++sequence.current : null, position: 0 });
  }, [visible, exerciseId, reduced, illustrated]);
  useEffect(() => {
    if (!replaying || !active || demo == null) return;
    scheduleOnUI(() => {
      'worklet';
      if (pass.value !== demo) {
        progress.value = 0;
        pass.value = demo;
      }
      progress.value = withTiming(1, {
        duration: (1 - progress.value) * count * COUNT_IN_TICK_MS,
        easing: Easing.linear,
      });
    });
    return () => cancelAnimation(progress);
  }, [demo, replaying, active, progress, pass, count]);
  const showCue = (token: number, next: number) => {
    setReplay((state) => state.demo === token && state.position !== next ? { demo: token, position: next } : state);
  };
  useAnimatedReaction(
    () => replaying && active && pass.value === demo ? Math.floor(progress.value * count) : null,
    (next, previous) => {
      if (demo != null && next != null && next !== previous) runOnJS(showCue)(demo, next);
    },
  );
  if (exerciseId == null || EXERCISES_BY_ID[exerciseId] == null) return <Sheet visible={false} onClose={onClose}>{null}</Sheet>;
  const exercise = exerciseById(exerciseId);
  if (technique) {
    return (
      <Sheet visible={visible} onClose={onClose} bleed>
        <Text style={styles.techniqueTitle} accessibilityRole="header">{t(exercise.titleKey)}</Text>
        <View style={styles.technique}>
          {visible && <TechniquePreview key={exerciseId} id={exerciseId} width={width} active={active} side={side} />}
        </View>
        <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.dismiss, pressed && styles.pressed]}>
          <Text style={styles.dismissLabel}>{t('common.close')}</Text>
        </Pressable>
      </Sheet>
    );
  }
  return (
    <Sheet visible={visible} onClose={onClose} bleed={illustrated}>
      {illustrated && (
        <View style={styles.infoTop}>
          {visible ? (
            <MotionStage
              exerciseId={exerciseId}
              steps={steps}
              index={index}
              width={width}
              side={side}
              phase={replaying ? 'move' : 'pose'}
              active={active && replaying}
              reducedMotion={reduced}
              clock={replaying ? { progress, window: [index / count, (index + 1) / count], complete: position === count } : null}
            />
          ) : <View style={{ height: Math.round(width * 0.75) }} />}
        </View>
      )}
      <View style={styles.row}>
        <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={[styles.header, styles.infoTitle]}>
          {exercise.title}
        </Text>
      </View>
      {illustrated ? (
        <View>
          {steps.map((pose, i) => (
            <Pressable
              key={pose.cueKey}
              accessibilityRole="button"
              accessibilityState={{ selected: i === index }}
              onPress={() => setReplay({ demo: null, position: i })}
              style={({ pressed }) => [styles.poseRow, pressed && styles.pressed]}
              onLongPress={replay}>
              <View style={[styles.poseIndex, i === index && styles.poseIndexOn]}>
                <Text style={[styles.poseNumber, i === index && styles.poseNumberOn]}>{i + 1}</Text>
              </View>
              <Text style={styles.rowText}>{t(pose.cueKey)}</Text>
            </Pressable>
          ))}
        </View>
      ) : <StepList steps={steps?.map((step) => t(step.cueKey)) ?? stepsOf(exercise.cue)} />}
      <SlabButton label={t('common.close')} onPress={onClose} style={styles.close} />
    </Sheet>
  );
}

/** "0-3 is fine. 4-5 is OK if it settles by next morning. 6 or more - stop." */
export function PainRuleSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
        {t('player.painRule.title')}
      </Text>
      <Text style={styles.rule}>{t('player.painRule.body')}</Text>
      <Action label={t('player.painRule.ok')} onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  dim: { backgroundColor: 'rgba(0,0,0,0.32)' },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '92%',
    overflow: 'hidden',
    // Lifted off the page in dark, where a black sheet under a dim of black
    // would have no edge.
    backgroundColor: themed((t, scheme) => (scheme === 'dark' ? t.colors.surface : t.colors.bg)),
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderCurve: 'continuous',
  },
  cardBody: { paddingHorizontal: GUTTER, paddingTop: 28, paddingBottom: 8, gap: 16 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12 },
  restBody: { ...fonts.semibold(19, -0.25), color: colors.text },
  cardBleed: { paddingTop: 0 },
  floating: { left: SIDE, right: SIDE, borderRadius: 24, paddingBottom: 16 },
  floatingBody: { paddingHorizontal: 16, paddingTop: 24 },
  floatingFooter: { paddingHorizontal: 16 },
  cardButton: { height: 48, minHeight: 48 },
  title: { ...dawnType.title, color: colors.text },
  header: { ...dawnType.header, color: colors.text, marginTop: 4 },
  body: { ...dawnType.body, color: colors.text2 },
  rule: { ...dawnType.body, color: colors.text, marginBottom: 8 },
  scores: { gap: 8 },
  scoreRow: { flexDirection: 'row', gap: 8 },
  score: {
    flex: 1,
    aspectRatio: 1,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreOn: { backgroundColor: colors.accent },
  scoreText: { ...fonts.semibold(20), color: colors.text, fontVariant: ['tabular-nums'] },
  scoreTextOn: { color: colors.onAccent },
  spacer: { flex: 1 },
  rows: { alignSelf: 'stretch' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowText: { ...dawnType.body, color: colors.text, flexShrink: 1 },
  infoTop: {
    marginHorizontal: -GUTTER,
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'center',
  },
  infoTitle: { flex: 1 },
  techniqueTitle: { ...fonts.display(22, -0.75), color: colors.text, marginTop: 18, textAlign: 'center' },
  technique: { marginHorizontal: -GUTTER, alignItems: 'center' },
  dismiss: { minHeight: 46, borderRadius: 24, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  dismissLabel: { ...fonts.medium(17), color: colors.text },
  replay: { maxWidth: '45%', minHeight: 48, flexDirection: 'row', gap: 6, alignItems: 'center' },
  replayText: { ...dawnType.bodyStrong, color: colors.accent, flexShrink: 1 },
  poseRow: { flexDirection: 'row', minHeight: 52, paddingVertical: 6, gap: 12, alignItems: 'center' },
  poseIndex: { width: 32, height: 32, borderRadius: 9, borderCurve: 'continuous', backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  poseIndexOn: { backgroundColor: colors.accent },
  poseNumber: { ...fonts.semibold(17), color: colors.accent },
  poseNumberOn: { color: colors.onAccent },
  close: { marginTop: 8 },
  stopTitle: { ...fonts.semibold(24), lineHeight: 32, color: colors.text },
  stopLine: { ...fonts.regular(17), lineHeight: 24, color: colors.text2 },
  stopMove: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopMoveText: { flex: 1, gap: 2 },
  stopMoveTitle: { ...fonts.semibold(17), color: colors.text },
  stopMoveMeta: { ...fonts.regular(17), color: colors.text2 },
  steps: { gap: 0 },
  step: { flexDirection: 'row', gap: 16, alignItems: 'stretch' },
  stepRail: { width: 12, alignItems: 'center', paddingTop: 8 },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  stepLine: { flex: 1, width: StyleSheet.hairlineWidth * 2, backgroundColor: colors.separator, marginTop: 4, marginBottom: -4 },
  stepText: { flex: 1, ...dawnType.body, color: colors.text, paddingBottom: 18 },
  menuRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 10 },
  menuText: { flex: 1, ...fonts.medium(17), color: colors.text },
  menuRule: { marginLeft: 40 },
  pressed: { opacity: 0.55 },
});
