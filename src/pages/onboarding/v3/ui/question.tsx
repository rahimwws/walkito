import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mint, onMint, SoftArt } from '@/features/onboarding-offer';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { V3StepProps } from './step-props';

export const paper = '#211D30';
export const aqua = mint;
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

export function ProgressHeader({ at, of, back, disabled, trailing, skipName, light }: {
  trailing?: () => void; skipName?: boolean; light?: boolean; at: number; of: number; back: () => void; disabled: boolean;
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
      <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} disabled={disabled} onPress={back}
        style={({ pressed }) => [s.back, light && s.backLight, pressed && s.dim]}>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color={light ? paper : "#FFF"} />
      </Pressable>
      <View style={[s.track, light && s.lightTrack]} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: at, max: of }}>
        <Animated.View style={[s.progress, light && s.lightProgress, fill]} />
      </View>
      {trailing && <Pressable accessibilityRole="button" disabled={disabled} style={s.none} onPress={trailing}>
        <Text style={s.noneText}>{t(skipName ? 'v3.name.ctaSkip' : 'firstLight.noPain')}</Text>
      </Pressable>}
    </View>
  );
}

export function Header({ title }: { page: V3StepProps; title?: string }) {
  return <View style={s.spacer}>{title && <Text style={s.heading}>{title}</Text>}</View>;
}

type ActionProps = { label: string; onPress: () => void; disabled?: boolean };

function Button({ label, onPress, disabled, white }: ActionProps & { white?: boolean }) {
  const reduce = useReducedMotion();
  const down = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: reduce ? 1 : down.value }] }));
  return (
    <Animated.View style={[white ? s.wide : s.button, motion]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
        onPressIn={() => { down.value = withTiming(0.97, { duration: 110 }); }}
        onPressOut={() => { down.value = withTiming(1, { duration: 110 }); }}
        style={[white ? s.white : s.action, disabled && s.dim]}>
        <Text maxFontSizeMultiplier={1.4} style={[s.next, white && s.whiteText]}>{label}</Text>
        {!white && <HugeiconsIcon icon={ArrowRight01Icon} size={19} color={onMint} />}
      </Pressable>
    </Animated.View>
  );
}

export function Action(props: ActionProps) {
  return <Button {...props} />;
}

export function WhiteAction(props: ActionProps) {
  return <Button {...props} white />;
}

export function Link({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={({ pressed }) => [s.link, (disabled || pressed) && s.dim]}>
      <Text style={s.linkLabel}>{label}</Text>
    </Pressable>
  );
}

type RowProps = ActionProps & { selected: boolean; multi?: boolean; caption?: string; compact?: boolean; long?: boolean };

export function AnswerRow({ label, caption, onPress, multi, selected, compact, long }: RowProps) {
  const reduce = useReducedMotion();
  const fill = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    fill.value = withTiming(selected ? 1 : 0, { duration: 150 });
  }, [fill, selected]);
  const highlight = useAnimatedStyle(() => ({ opacity: fill.value }));
  return (
    <Pressable accessibilityRole={multi ? 'checkbox' : 'radio'} accessibilityState={{ checked: selected }} onPress={onPress}
      style={({ pressed }) => [s.row, compact && s.compact, long && s.long, pressed && s.picked]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.picked, highlight]} />
      <View style={sheet.fill}>
        <Text style={s.label}>{label}</Text>
        {caption && <Text style={s.caption}>{caption}</Text>}
      </View>
      <View style={[s.mark, multi && s.box, selected && s.chosen]}>
        {selected && <Animated.View entering={reduce ? undefined : FadeIn.duration(180)}>
          <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2.6} color={onMint} />
        </Animated.View>}
      </View>
    </Pressable>
  );
}

type FrameProps = {
  page: V3StepProps;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children?: ReactNode;
  trailing?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  leading?: ReactNode;
  display?: boolean;
};

export function Question({ page, title, subtitle, footer, children, trailing, contentStyle, leading, display }: FrameProps) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top, overflow: 'hidden' }]}>
      <Header page={page} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.scroll, !footer && { paddingBottom: bottom + 20 }]}>
        {leading}
        <Text accessibilityRole="header" style={display ? sheet.display : sheet.title}>{title}</Text>
        {subtitle && <Text style={sheet.hint}>{subtitle}</Text>}
        <View style={[s.options, contentStyle]}>{children}</View>
        {trailing}
      </ScrollView>
      {footer && <View style={[s.bottom, { paddingBottom: Math.max(bottom + 2, 20) }]}>{footer}</View>}
    </ReplayMask>
  );
}

export function Landmark({ name, height, panel }: {
  name: 'walk' | 'seat' | 'morning' | 'raise'; height: number; panel?: boolean;
}) {
  const { width } = useWindowDimensions();
  const size = Math.min(height, width - 32);
  const figure = size * (panel ? 0.92 : name === 'walk' ? 0.85 : 0.8);
  return (
    <View pointerEvents="none" style={[sheet.plate, s.center, { height: size, width: panel ? '100%' : size, borderRadius: panel ? 22 : size / 2 }]}>
      <View style={[s.shadow, { width: figure * (name === 'morning' ? 0.9 : 0.64), bottom: (size - figure) * 0.43 }]} />
      <SoftArt name={name} width={panel ? width - 48 : size} height={figure} />
    </View>
  );
}

export function Landscape({ seated = false }: { seated?: boolean }) {
  const { width, height } = useWindowDimensions();
  const h = Math.min(height * (seated ? 0.60 : 0.62), width * 1.45);
  return (
    <View pointerEvents="none" style={[s.landscape, { height: h }]}>
      <View style={s.scene}><SoftArt name="scene" width={width} height={h * 0.74} fit="cover" /></View>
      <View style={[s.figure, { bottom: h * 0.12 }]}>
        <View style={[s.shadow, { width: width * 0.65 }]} />
        <SoftArt name={seated ? 'seat' : 'walk'} width={width} height={h * 0.67} />
      </View>
      <View style={s.shade} />
    </View>
  );
}

export function Photo({ title, subtitle, footer, trailing }: FrameProps) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ReplayMask style={s.photo}>
      <Landscape seated />
      <ScrollView contentContainerStyle={[s.photoBody, { paddingTop: top + 70 }]}>
        <Text accessibilityRole="header" style={s.photoTitle}>{title}</Text>
        {subtitle && <Text style={s.sub}>{subtitle}</Text>}
      </ScrollView>
      <View style={[s.photoActions, { paddingBottom: Math.max(bottom + 2, 20) }]}>{footer}{trailing}</View>
    </ReplayMask>
  );
}

export const sheet = StyleSheet.create({
  plate: { alignSelf: 'center', backgroundColor: '#F8F2ED', borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: paper, overflow: 'hidden' },
  fill: { flex: 1 },
  title: { ...fonts.regular(23, -0.55), color: '#F5F5F7', lineHeight: 28 },
  display: { ...fonts.display(31, -1.05), lineHeight: 37, color: '#F5F5F7' },
  hint: { ...fonts.regular(17, -0.3), color: '#C9C6D2', lineHeight: 23, marginTop: 9 },
  copy: { ...fonts.regular(18, -0.35), color: '#F5F5F7', lineHeight: 25 },
});

const s = StyleSheet.create({
  header: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 16 },
  back: { height: 44, width: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FFFFFF62', backgroundColor: '#211D3045' },
  backLight: { backgroundColor: '#FFFFFF99', borderColor: '#211D3050' },
  lightTrack: { backgroundColor: '#211D301F' },
  lightProgress: { backgroundColor: paper },
  track: { flex: 1, height: 3, backgroundColor: '#40394E', borderRadius: 2, overflow: 'hidden' },
  progress: { height: 3, borderRadius: 2, transformOrigin: 'left center', backgroundColor: aqua },
  heading: { ...fonts.semibold(18), textAlign: 'center', color: '#FFF' },
  spacer: { height: 48, justifyContent: 'center' },
  scroll: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 31, paddingBottom: 8 },
  options: { gap: 5, marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 66, paddingHorizontal: 12, paddingVertical: 12, gap: 14, borderRadius: 12 },
  long: { minHeight: 63 },
  compact: { minHeight: 60 },
  picked: { backgroundColor: '#302B40', borderRadius: 12 },
  label: { ...fonts.regular(18, -0.38), lineHeight: 24, color: '#F5F5F7' },
  caption: { ...fonts.regular(17, -0.32), color: '#C9C6D2', lineHeight: 23 },
  mark: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#918CA1', alignItems: 'center', justifyContent: 'center' },
  chosen: { borderColor: aqua, backgroundColor: aqua },
  box: { borderRadius: 5 },
  bottom: { paddingHorizontal: 16, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 15 },
  wide: { alignSelf: 'stretch' },
  button: { flexShrink: 1 },
  action: { minHeight: 50, minWidth: 111, borderRadius: 30, gap: 13, paddingVertical: 10, paddingHorizontal: 21, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: aqua },
  next: { ...fonts.medium(18, -0.35), color: onMint, flexShrink: 1, textAlign: 'center' },
  dim: { opacity: 0.36 },
  white: { backgroundColor: '#F5F5F7', minHeight: 52, paddingHorizontal: 27, paddingVertical: 12, borderRadius: 32, justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  linkLabel: { ...fonts.regular(17, -0.3), color: '#F5F5F7', textAlign: 'center' },
  whiteText: { color: '#0E0B15' },
  none: { minHeight: 44, maxWidth: '65%', justifyContent: 'center' },
  noneText: { ...fonts.regular(17, -0.4), color: '#F5F5F7', textAlign: 'right' },
  center: { alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', bottom: -1, height: 9, borderRadius: '50%', backgroundColor: '#30282214' },
  landscape: { position: 'absolute', top: 0, width: '100%', overflow: 'hidden', backgroundColor: '#F8F2ED' },
  scene: { position: 'absolute', bottom: 0 },
  figure: { position: 'absolute', alignItems: 'center' },
  shade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, transparent 74%, #0E0B1555 86%, #0E0B15 100%)' },
  photo: { flex: 1, backgroundColor: '#0E0B15' },
  photoBody: { flexGrow: 1, paddingHorizontal: 20, justifyContent: 'flex-end', paddingBottom: 36 },
  photoTitle: { ...fonts.display(36, -1.3), lineHeight: 40, color: '#F5F5F7', maxWidth: 300 },
  photoActions: { paddingHorizontal: 16 },
  sub: { ...fonts.regular(18, -0.35), lineHeight: 25, marginTop: 15, color: '#F5F5F7' },
});
