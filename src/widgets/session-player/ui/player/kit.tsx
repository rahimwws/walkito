import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ColorValue,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { EXERCISES_BY_ID, exerciseById, moveLook, planMeta } from '@/entities/program';
import { bitepal, bodyColors, colors, derive, fonts, target, themes, type BodyPart } from '@/shared/config';
import { mix } from '@/shared/lib/color';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { Mascot, MascotStill, type MascotHandle, type MascotRig, type MascotShot } from '@/shared/ui/mascot';

import { illustrationFor, posterFor } from '../../config/exercise-posters';

/** BitePal's page: every screen of the session sits on the cool grey with
 * white cards on it. */
export const ink = {
  page: bitepal.page,
  canvas: bitepal.page,
  card: bitepal.card,
  text: colors.text,
  grey: colors.text2,
  label: colors.text3,
  rule: colors.separator,
  studio: '#ECF0F1',
} as const;

export const SIDE = 20;

/** Dynamic Type ceilings for display type only: titles and big numerals
 * still grow, body text is never capped. */
export const TITLE_SCALE = 2;
export const NUMERAL_SCALE = 1.2;

/** BitePal's white card: a 24pt corner, flat on the grey. */
export const cardStyle = {
  backgroundColor: bitepal.card,
  borderRadius: bitepal.cardRadius,
  borderCurve: 'continuous',
} as const satisfies ViewStyle;

/** A colour mixed into the card, opaque: the pastel behind a move's picture,
 * and in dark the same share of it on the dark card. Opaque so the drawing's
 * white multiplies into it rather than through it. */
export function soft(color: ColorValue, amount = 0.24): ColorValue {
  return derive(color, (hex, scheme) => mix(themes[scheme].colors.surface, hex, amount));
}

/**
 * The disc behind a move's drawing. The drawings have a white ground that is
 * multiplied into the disc, so a dark disc would sink the figure with it: in
 * dark it stays the light pastel, dimmed a little so it does not glare off the
 * black page.
 */
export function pastel(color: ColorValue): ColorValue {
  return derive(color, (hex, scheme) => {
    const light = mix('#FFFFFF', hex, 0.24);
    return scheme === 'dark' ? mix(light, themes.dark.colors.surface, 0.18) : light;
  });
}

/** BitePal's header scene (#108): the warm card the character stands in. */
export const sceneStyle = {
  ...cardStyle,
  backgroundColor: soft(bodyColors.toes, 0.2),
} as const satisfies ViewStyle;

/**
 * Which part of the foot or leg a move works, read from what the plan says it
 * trains: toes by name, then calf, arch, and the balance and hip work that
 * steadies the ankle; the stretches and rolling left over are for the heel
 * and the sole under it.
 */
export function bodyPartOf(exerciseId: string | null | undefined): BodyPart | null {
  if (exerciseId == null || EXERCISES_BY_ID[exerciseId] == null) return null;
  if (exerciseId.includes('toe')) return 'toes';
  const meta = planMeta(exerciseId);
  if (meta == null) return 'heel';
  if (meta.tags.includes('calf')) return 'calf';
  if (meta.tags.includes('arch') || meta.chain === 'arch') return 'arch';
  if (meta.kind === 'balance' || meta.chain === 'hip' || meta.tags.includes('balance')) return 'ankle';
  return 'heel';
}

/** A move's colour: the part it works, or the brand violet for no move. */
export function moveColor(exerciseId: string | null | undefined): ColorValue {
  const part = bodyPartOf(exerciseId);
  return part == null ? colors.accent : bodyColors[part];
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** The one primary action on a screen: BitePal's black pill, full width, 56pt. */
export function Capsule({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  disabled,
  style,
  icon,
}: ButtonProps & {
  /** A glyph before the label: the lock on a Start that raises the plans. */
  icon?: IconSvgElement;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled === true }}
      disabled={disabled}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [styles.capsule, disabled && styles.off, pressed && styles.pressed, style]}>
      <View style={styles.capsuleRow}>
        {icon != null && <HugeiconsIcon icon={icon} size={22} color={bitepal.onPrimary} strokeWidth={2.2} />}
        <Text style={styles.capsuleText} maxFontSizeMultiplier={TITLE_SCALE}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** Everything secondary: words only, 48pt tall. */
export function TextButton({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  disabled,
  style,
  quiet = false,
  maxScale = TITLE_SCALE,
}: ButtonProps & { quiet?: boolean; maxScale?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled === true }}
      disabled={disabled}
      hitSlop={4}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.text, disabled && styles.off, pressed && styles.pressed, style]}>
      <Text style={[styles.textLabel, quiet && styles.textQuiet]} maxFontSizeMultiplier={maxScale}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * A round icon button. `raised` is white, for the grey page (back, close,
 * transport); `well` is BitePal's grey circle inside a white card (its +);
 * `ink` is the black one, for the screen's main control.
 */
export function RoundButton({
  icon,
  label,
  hint,
  onPress,
  size = 48,
  iconSize,
  tone = 'raised',
  disabled,
  style,
}: {
  icon: IconSvgElement;
  /** Read by VoiceOver: the button has no words. */
  label: string;
  /** What the press does, when the label alone does not say it. */
  hint?: string;
  onPress: () => void;
  size?: number;
  iconSize?: number;
  tone?: 'raised' | 'well' | 'ink';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: disabled === true }}
      disabled={disabled}
      hitSlop={Math.max(0, (target.min - size) / 2)}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.round,
        tone === 'raised' ? styles.raised : tone === 'well' ? styles.well : styles.inkButton,
        { width: size, height: size, borderRadius: size / 2 },
        disabled && styles.off,
        pressed && styles.pressed,
        style,
      ]}>
      <HugeiconsIcon
        icon={icon}
        size={iconSize ?? Math.round(size * 0.42)}
        color={tone === 'ink' ? bitepal.onPrimary : ink.text}
        strokeWidth={2}
      />
    </Pressable>
  );
}

/** BitePal's small grey label at a card's top-left ("Calories eaten"). */
export function CardLabel({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text maxFontSizeMultiplier={TITLE_SCALE} style={[styles.cardLabel, style]}>
      {children}
    </Text>
  );
}

/** The big bold figure under the label, its unit smaller and grey ("300 ml"). */
export function BigNumber({
  value,
  unit,
  size = 44,
  maxScale = TITLE_SCALE,
  style,
}: {
  value: string | number;
  unit?: string | null;
  size?: number;
  maxScale?: number;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text maxFontSizeMultiplier={maxScale} style={[fonts.heavy(size, -1), styles.big, style]}>
      {value}
      {unit != null && <Text style={[fonts.bold(Math.max(19, Math.round(size * 0.42))), styles.bigUnit]}>{' ' + unit}</Text>}
    </Text>
  );
}

/**
 * Where a run stands as rounded segments, Peloton's set bar: `done` filled in
 * `color`, the one under way in its soft tint, the rest on the track. Drawn
 * only; the caller says it to VoiceOver.
 */
export function Segments({
  total,
  done,
  color,
  height = 8,
  style,
}: {
  total: number;
  /** How many are behind; the next one is the one under way. */
  done: number;
  color: ColorValue;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.segments, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.segment,
            { height, borderRadius: height / 2 },
            i < done ? { backgroundColor: color } : i === done ? { backgroundColor: soft(color, 0.45) } : null,
          ]}
        />
      ))}
    </View>
  );
}

/** A secondary action as a soft pill: a glyph and a short word, 48pt tall. */
export function ChipButton({
  icon,
  label,
  onPress,
  accessibilityHint,
  style,
}: {
  icon: IconSvgElement;
  label: string;
  onPress: () => void;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      hitSlop={4}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed, style]}>
      <HugeiconsIcon icon={icon} size={20} color={ink.grey} strokeWidth={2} />
      <Text style={styles.chipText} maxFontSizeMultiplier={TITLE_SCALE}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A ring that fills to `value` (0-1) from twelve o'clock, on the light track. */
export function Ring({
  size,
  stroke = 6,
  value,
  color,
  children,
}: {
  size: number;
  stroke?: number;
  value: number;
  color: ColorValue;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const around = 2 * Math.PI * r;
  const share = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} style={styles.turn}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={bitepal.track} strokeWidth={stroke} fill="none" />
        {share > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${around} ${around}`}
            strokeDashoffset={around * (1 - share)}
            fill="none"
          />
        )}
      </Svg>
      <View style={styles.ringMiddle}>{children}</View>
    </View>
  );
}

/** BitePal's thin coloured bar on its light track. */
export function Bar({ value, color, style }: { value: number; color: ColorValue; style?: StyleProp<ViewStyle> }) {
  const share = Math.max(0, Math.min(1, value));
  return (
    <View style={[styles.bar, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {share > 0 && <View style={[styles.barFill, { width: `${share * 100}%`, backgroundColor: color }]} />}
    </View>
  );
}

/**
 * A move's picture: the figure on a pastel disc in the colour of the part it
 * works. The drawing is multiplied into the disc, so its white ground takes
 * the colour and the figure keeps its own. Falls back to the still from the
 * clip, cropped round, and then to the kind's emoji.
 */
export function MoveCircle({
  exerciseId,
  size,
  children,
  style,
}: {
  exerciseId: string | null | undefined;
  size: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const drawing = exerciseId == null ? null : illustrationFor(exerciseId);
  const still = drawing == null && exerciseId != null ? posterFor(exerciseId) : null;
  const known = exerciseId != null && EXERCISES_BY_ID[exerciseId] != null;
  return (
    <View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: pastel(moveColor(exerciseId)) }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {drawing != null ? (
        <Image
          source={drawing}
          resizeMode="contain"
          style={[styles.drawing, { width: size * 1.6, height: size * 0.9 }]}
          accessibilityIgnoresInvertColors
        />
      ) : still != null ? (
        <Image
          source={still}
          resizeMode="cover"
          style={{ width: Math.round((size * 4) / 3), height: size }}
          accessibilityIgnoresInvertColors
        />
      ) : known ? (
        <FluentIcon name={moveLook(exerciseId, exerciseById(exerciseId).category).art} size={size * 0.5} />
      ) : null}
      {children}
    </View>
  );
}

/**
 * The mascot as BitePal stands its character in a screen's header: alive
 * while its screen is in front, still behind another one, and the still art
 * with Reduce Motion. `shot` plays once after it lands. Silent: the screen's
 * own haptic is the sound of the moment.
 */
export function SessionMascot({
  rig,
  size,
  shot,
  surface = bitepal.card,
  style,
}: {
  rig: MascotRig;
  size: number;
  shot?: MascotShot;
  surface?: ColorValue;
  style?: StyleProp<ViewStyle>;
}) {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const mascot = useRef<MascotHandle>(null);
  useEffect(() => {
    if (shot == null || reduceMotion) return;
    const timer = setTimeout(() => mascot.current?.play(shot), 450);
    return () => clearTimeout(timer);
    // Once per mount: the screen mounts it fresh each time it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={style}>
      {reduceMotion ? (
        <MascotStill rig={rig} size={size} surface={surface} />
      ) : (
        <Mascot ref={mascot} rig={rig} size={size} surface={surface} paused={!focused} />
      )}
    </View>
  );
}

export function Hairline() {
  return <View style={styles.hairline} />;
}

const styles = StyleSheet.create({
  capsule: {
    alignSelf: 'stretch',
    minHeight: target.primary,
    borderRadius: 999,
    backgroundColor: bitepal.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  capsuleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  capsuleText: { ...fonts.bold(19), color: bitepal.onPrimary, textAlign: 'center', flexShrink: 1 },
  text: { minHeight: target.min, justifyContent: 'center', paddingHorizontal: 4 },
  textLabel: { ...fonts.semibold(19), color: ink.text, textAlign: 'center' },
  textQuiet: { ...fonts.medium(19), color: ink.grey },
  round: { alignItems: 'center', justifyContent: 'center' },
  raised: { backgroundColor: bitepal.card },
  well: { backgroundColor: bitepal.well },
  inkButton: { backgroundColor: bitepal.primary },
  cardLabel: { ...fonts.semibold(17), color: ink.label },
  big: { color: ink.text, fontVariant: ['tabular-nums'] },
  bigUnit: { color: ink.label },
  turn: { transform: [{ rotate: '-90deg' }, { scaleY: -1 }] },
  ringMiddle: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, backgroundColor: bitepal.track },
  chip: {
    minHeight: target.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: bitepal.card,
  },
  chipText: { ...fonts.semibold(17), color: ink.grey },
  bar: { height: 6, borderRadius: 3, backgroundColor: bitepal.track, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  disc: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  drawing: { mixBlendMode: 'multiply' },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: ink.rule, alignSelf: 'stretch' },
  pressed: { opacity: 0.55 },
  off: { opacity: 0.35 },
});
