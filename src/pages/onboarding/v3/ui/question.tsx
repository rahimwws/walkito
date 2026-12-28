import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mint, onMint } from '@/features/onboarding-offer';
import { fonts, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

export const paper = '#211D30';
export const aqua = mint;

export function ProgressHeader({
  at,
  of,
  back,
  disabled,
  light,
}: {
  light?: boolean;
  at: number;
  of: number;
  back: () => void;
  disabled: boolean;
}) {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const progress = useSharedValue(at / of);
  useEffect(() => {
    progress.value = withTiming(at / of, { duration: 320, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  }, [at, of, progress]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));
  return (
    <View pointerEvents="box-none" style={[s.header, { top: top + 4 }]}>
      {at > 1 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          disabled={disabled}
          onPress={back}
          style={({ pressed }) => [s.back, light && s.backLight, pressed && s.dim]}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color={light ? paper : '#FFF'} />
        </Pressable>
      )}
      <View
        style={[s.track, light && s.lightTrack]}
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, now: at, max: of }}
      >
        <Animated.View style={[s.progress, light && s.lightProgress, fill]} />
      </View>
    </View>
  );
}

type ActionProps = { label: string; onPress: () => void; disabled?: boolean };

export function Action({ label, onPress, disabled, primary }: ActionProps & { primary?: boolean }) {
  const reduce = useReducedMotion();
  const down = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: reduce ? 1 : down.value }] }));
  return (
    <Animated.View style={[s.button, motion]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => {
          down.value = withTiming(0.97, { duration: 110 });
        }}
        onPressOut={() => {
          down.value = withTiming(1, { duration: 110 });
        }}
        style={[s.action, primary && s.primary, disabled && s.dim]}
      >
        <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.next}>
          {label}
        </Text>
        {!primary && <HugeiconsIcon icon={ArrowRight01Icon} size={19} color={onMint} />}
      </Pressable>
    </Animated.View>
  );
}

export function Link({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.link, (disabled || pressed) && s.dim]}
    >
      <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.linkLabel}>{label}</Text>
    </Pressable>
  );
}

type RowProps = ActionProps & {
  selected: boolean;
  multi?: boolean;
  caption?: string;
  trailing?: string;
  compact?: boolean;
  column?: boolean;
  long?: boolean;
};

export function AnswerRow({ label, caption, trailing, onPress, multi, selected, compact, column, long }: RowProps) {
  const reduce = useReducedMotion();
  const fill = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    fill.value = withTiming(selected ? 1 : 0, { duration: 150 });
  }, [fill, selected]);
  const highlight = useAnimatedStyle(() => ({ opacity: fill.value }));
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [s.row, compact && s.compact, column && s.column, long && s.long, pressed && s.picked]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.picked, highlight]} />
      {!trailing && (
        <View style={sheet.fill}>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={column ? s.columnLabel : s.label}>{label}</Text>
          {caption && <Text maxFontSizeMultiplier={v3MaxScale.body} style={s.caption}>{caption}</Text>}
        </View>
      )}
      <View style={[s.mark, multi && s.box, selected && s.chosen]}>
        {selected && (
          <Animated.View entering={reduce ? undefined : FadeIn.duration(180)}>
            <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2.6} color={onMint} />
          </Animated.View>
        )}
      </View>
      {trailing && (
        <>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={s.label}>{label}</Text>
          <Text maxFontSizeMultiplier={v3MaxScale.button} style={[s.label, sheet.fill, { textAlign: 'right' }]}>{trailing}</Text>
        </>
      )}
    </Pressable>
  );
}

export const sheet = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper, overflow: 'hidden' },
  fill: { flex: 1 },
  title: { ...fonts.regular(23, -0.55), color: '#F5F5F7', lineHeight: 28 },
  display: { ...fonts.display(31, -1.05), lineHeight: 37, color: '#F5F5F7' },
  hint: { ...fonts.regular(17, -0.3), color: '#C9C6D2', lineHeight: 23, marginTop: 9 },
  copy: { ...fonts.regular(18, -0.35), color: '#F5F5F7', lineHeight: 25 },
});

const s = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: 16,
  },
  back: {
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF62',
    backgroundColor: '#211D3045',
  },
  backLight: { backgroundColor: '#FFFFFF99', borderColor: '#211D3050' },
  lightTrack: { backgroundColor: '#211D301F' },
  lightProgress: { backgroundColor: paper },
  track: { flex: 1, height: 3, backgroundColor: '#40394E', borderRadius: 2, overflow: 'hidden' },
  progress: { height: 3, borderRadius: 2, transformOrigin: 'left center', backgroundColor: aqua },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 66,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 14,
    borderRadius: 12,
  },
  long: { minHeight: 63 },
  compact: { minHeight: 52, paddingVertical: 6 },
  column: { width: '49%', minHeight: 48, paddingHorizontal: 5, paddingVertical: 5, gap: 5 },
  columnLabel: { ...fonts.regular(17, -0.38), lineHeight: 21, color: '#F5F5F7' },
  picked: { backgroundColor: '#302B40', borderRadius: 12 },
  label: { ...fonts.regular(18, -0.38), lineHeight: 24, color: '#F5F5F7' },
  caption: { ...fonts.regular(17, -0.32), color: '#C9C6D2', lineHeight: 23 },
  mark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#918CA1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chosen: { borderColor: aqua, backgroundColor: aqua },
  box: { borderRadius: 5 },
  button: { flexShrink: 1 },
  action: {
    minHeight: 50,
    minWidth: 111,
    borderRadius: 30,
    gap: 13,
    paddingVertical: 10,
    paddingHorizontal: 21,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: aqua,
  },
  next: { ...fonts.medium(18, -0.35), color: onMint, flexShrink: 1, textAlign: 'center' },
  primary: { minHeight: 56, justifyContent: 'center' },
  dim: { opacity: 0.36 },
  link: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  linkLabel: { ...fonts.regular(17, -0.3), color: '#F5F5F7', textAlign: 'center' },
});
