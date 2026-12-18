import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Contours } from '@/features/foot-map';
import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { V3StepProps } from './step-props';

export const paper = '#1B1C1E';
export const aqua = '#8DF2DD';
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

export function ProgressHeader({ at, of, back, disabled }: { at: number; of: number; back: () => void; disabled: boolean }) {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const progress = useSharedValue(at / of);
  useEffect(() => {
    progress.value = withTiming(at / of, { duration: 320, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  }, [at, of, progress]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));
  return (
    <View pointerEvents="box-none" style={[s.header, { top }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} disabled={disabled} onPress={back}
        style={({ pressed }) => [s.back, pressed && s.dim]}>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={23} color="#FFF" />
      </Pressable>
      <View style={s.track} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: at, max: of }}>
        <Animated.View style={[s.progress, fill]} />
      </View>
    </View>
  );
}

export function Header({ title }: { page: V3StepProps; title?: string }) {
  return <View style={s.spacer}>{title && <Text style={s.heading}>{title}</Text>}</View>;
}

type ActionProps = { label: string; onPress: () => void; disabled?: boolean };

function Button({ label, onPress, disabled, white }: ActionProps & { white?: boolean }) {
  const down = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: down.value }] }));
  return (
    <Animated.View style={[white ? s.wide : s.button, motion]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
        onPressIn={() => { down.value = withTiming(0.97, { duration: 130 }); }}
        onPressOut={() => { down.value = withTiming(1, { duration: 130 }); }}
        style={[white ? s.white : s.action, disabled && s.dim]}>
        <Text maxFontSizeMultiplier={1.4} style={s.next}>{label}</Text>
        {!white && <HugeiconsIcon icon={ArrowRight02Icon} size={22} color="#102422" />}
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
      <View style={[s.mark, multi && s.box, selected && (multi ? s.checked : s.chosen)]}>
        {selected && <Animated.View entering={reduce ? undefined : FadeIn.duration(180)}>
          {multi ? <HugeiconsIcon icon={Tick02Icon} size={23} strokeWidth={1.8} color={aqua} /> : <View style={s.dot} />}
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
  const draw = !['pain', 'side', 'starting-point', 'proof-research', 'plan-reveal'].includes(page.step.key);
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top, overflow: 'hidden' }]}>
      {draw && <Contours />}
      <Header page={page} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.scroll, !footer && { paddingBottom: bottom + 20 }]}>
        {leading}
        <Text accessibilityRole="header" style={[display ? sheet.display : sheet.title, page.step.key === 'proof-research' && s.proof]}>{title}</Text>
        {subtitle && <Text style={sheet.hint}>{subtitle}</Text>}
        <View style={[s.options, contentStyle]}>{children}</View>
        {trailing}
      </ScrollView>
      {footer && <View style={[s.bottom, { paddingBottom: Math.max(bottom + 8, 22) }]}>{footer}</View>}
    </ReplayMask>
  );
}

export function Photograph({ source, blurRadius, zoomMs = 3800, style }: {
  source: ImageSourcePropType; blurRadius?: number; zoomMs?: number; style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const zoom = useSharedValue(reduce ? 1 : 1.075);
  useEffect(() => {
    zoom.value = withTiming(1, { duration: zoomMs, easing: easeOut });
  }, [zoom, zoomMs]);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value * (blurRadius ? 1.18 : 1) }] }));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.crop, style]}>
      <Animated.Image source={source} accessible={false} blurRadius={blurRadius} style={[s.image, motion]} />
    </View>
  );
}

export function Photo({ page, title, subtitle, footer, children, trailing, blurRadius, zoomMs, dim, source }: FrameProps & {
  blurRadius?: number; zoomMs?: number; dim?: number; source?: ImageSourcePropType;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const input = page.step.key === 'name';
  return (
    <ReplayMask style={s.photo}>
      <Photograph source={source ?? ROUTINE_STILLS.first_steps} blurRadius={blurRadius} zoomMs={zoomMs} />
      <View pointerEvents="none" style={dim == null ? s.shade : [StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: dim }]} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.photoBody, { paddingTop: top + 66, paddingBottom: Math.max(bottom + 8, 22) }]}>
        {!input && <View style={sheet.fill} />}
        <Text accessibilityRole="header" style={sheet.display}>{title}</Text>
        {subtitle && <Text style={[sheet.copy, s.sub]}>{subtitle}</Text>}
        {children}
        {input && <View style={sheet.fill} />}
        {footer}
        {trailing}
      </ScrollView>
    </ReplayMask>
  );
}

export const sheet = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper, overflow: 'hidden' },
  fill: { flex: 1 },
  title: { ...fonts.regular(24, -0.84), color: '#FCFCFA', lineHeight: 29.3 },
  display: { ...fonts.display(39, -1.9), lineHeight: 42, color: '#FCFCFA' },
  hint: { ...fonts.regular(17, -0.3), color: '#C3C5C6', lineHeight: 24, marginTop: 7 },
  copy: { ...fonts.regular(17, -0.3), color: '#FCFCFA', lineHeight: 24 },
});

const s = StyleSheet.create({
  header: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', height: 48, gap: 14 },
  back: { height: 44, width: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FFFFFF29', backgroundColor: '#1B1C1E52' },
  track: { flex: 1, height: 3, backgroundColor: '#393B3D', marginRight: 56, borderRadius: 2, overflow: 'hidden' },
  progress: { height: 3, borderRadius: 2, transformOrigin: 'left center', experimental_backgroundImage: 'linear-gradient(90deg, #40D9BB, #88EEEC)' },
  heading: { ...fonts.semibold(18), textAlign: 'center', color: '#FFF' },
  spacer: { height: 48, justifyContent: 'center' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8 },
  proof: { ...fonts.display(34, -1.7), lineHeight: 37 },
  options: { gap: 8, marginTop: 24, marginHorizontal: -8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 63, paddingLeft: 18, paddingRight: 16, paddingVertical: 8, gap: 15, borderRadius: 14 },
  long: { minHeight: 61 },
  compact: { minHeight: 54 },
  picked: { backgroundColor: '#2B2D2E', borderRadius: 14 },
  label: { ...fonts.regular(17, -0.3), lineHeight: 22.5, color: '#FCFCFA' },
  caption: { ...fonts.regular(15, -0.25), color: '#C3C5C6', marginTop: 4 },
  mark: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.6, borderColor: '#696B6D', alignItems: 'center', justifyContent: 'center' },
  chosen: { borderColor: aqua },
  checked: { borderWidth: 0 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: aqua },
  box: { borderRadius: 5 },
  bottom: { paddingHorizontal: 24, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 15 },
  wide: { alignSelf: 'stretch' },
  button: { flexShrink: 1 },
  action: { minHeight: 52, minWidth: 131, borderRadius: 32, gap: 27, paddingVertical: 10, paddingLeft: 24, paddingRight: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: aqua },
  next: { ...fonts.medium(17, -0.35), color: '#102422', flexShrink: 1, textAlign: 'center' },
  dim: { opacity: 0.36 },
  white: { backgroundColor: '#FCFCFA', minHeight: 55, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 32, justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  linkLabel: { ...fonts.regular(17, -0.3), color: '#FCFCFA', textAlign: 'center' },
  crop: { overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  photo: { flex: 1, backgroundColor: '#080908' },
  shade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #0909075C, transparent 24%, transparent 44%, #050706A8 63%, #060806 90%)' },
  photoBody: { flexGrow: 1, paddingHorizontal: 24 },
  sub: { marginTop: 14, marginBottom: 26 },
});
