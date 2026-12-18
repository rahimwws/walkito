import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { V3StepProps } from './step-props';

export const paper = '#1D1D1F';
export const aqua = '#8DEFE7';

function Back({ page }: { page: V3StepProps }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} disabled={page.busy} onPress={page.back}
      style={({ pressed }) => [s.back, pressed && s.dim]}>
      <HugeiconsIcon icon={ArrowLeft01Icon} size={27} color="#FFF" />
    </Pressable>
  );
}

export function Header({ page, title }: { page: V3StepProps; title?: string }) {
  const { at, of } = page.position;
  return (
    <View style={s.header}>
      <Back page={page} />
      {title ? <Text style={s.heading} numberOfLines={2}>{title}</Text> : (
        <View style={s.track} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: at, max: of }}>
          <View style={[s.progress, { width: `${(at / of) * 100}%` }]} />
        </View>
      )}
      <View style={s.space} />
    </View>
  );
}

type ActionProps = { label: string; onPress: () => void; disabled?: boolean };

export function Action({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.action, (disabled || pressed) && s.dim]}>
      <Text maxFontSizeMultiplier={1.4} style={s.next}>{label}</Text>
      <HugeiconsIcon icon={ArrowRight02Icon} size={24} color="#152124" />
    </Pressable>
  );
}

export function WhiteAction({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [s.white, (disabled || pressed) && s.dim]}>
      <Text style={s.cta}>{label}</Text>
    </Pressable>
  );
}

export function Link({ label, onPress, disabled }: ActionProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={({ pressed }) => [s.link, (disabled || pressed) && s.dim]}>
      <Text style={s.linkLabel}>{label}</Text>
    </Pressable>
  );
}

type RowProps = ActionProps & { selected: boolean; multi?: boolean; caption?: string };

export function AnswerRow({ label, caption, onPress, multi, selected }: RowProps) {
  return (
    <Pressable accessibilityRole={multi ? 'checkbox' : 'radio'} accessibilityState={{ checked: selected }} onPress={onPress}
      style={({ pressed }) => [s.row, (selected || pressed) && s.picked]}>
      <View style={sheet.fill}>
        <Text style={s.label}>{label}</Text>
        {caption && <Text style={sheet.hint}>{caption}</Text>}
      </View>
      {selected ? <HugeiconsIcon icon={Tick02Icon} size={26} strokeWidth={2.4} color={aqua} /> :
        <View style={[s.mark, multi && s.box]} />}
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
};

export function Question({ page, title, subtitle, footer, children, trailing, contentStyle }: FrameProps) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top }]}>
      <Svg pointerEvents="none" width={190} height={360} viewBox="0 0 190 360" style={s.watermark}>
        <Path d="M219 32C135 48 25 115 63 148C99 179 211 116 222 154C230 183 70 222 57 363" stroke="#29292B" strokeWidth={41} fill="none" />
      </Svg>
      <Header page={page} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.scroll, !footer && { paddingBottom: bottom + 20 }]}>
        <View style={s.intro}>
          <Text accessibilityRole="header" style={s.title}>{title}</Text>
          {subtitle && <Text style={sheet.hint}>{subtitle}</Text>}
        </View>
        <View style={[s.options, contentStyle]}>{children}</View>
        {trailing}
      </ScrollView>
      {footer && <View style={[s.bottom, { paddingBottom: bottom + 16 }]}>{footer}</View>}
    </ReplayMask>
  );
}

export function Photo({ page, title, subtitle, footer, children, trailing }: FrameProps) {
  const { top, bottom } = useSafeAreaInsets();
  const t = useT();
  const input = page.step.key === 'name';
  return (
    <ReplayMask style={sheet.fill}>
      <Image source={ROUTINE_STILLS.post_run} blurRadius={45} accessible={false} style={s.photo} />
      <View style={[s.header, { marginTop: top }]}>
        <Back page={page} />
        <Text style={s.brand}>{t('splash.wordmark')}</Text>
        <View style={s.space} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.photoBody, { paddingBottom: bottom + (input ? 12 : 100) }, input && s.input]}>
        <Text accessibilityRole="header" style={s.photoTitle}>{title}</Text>
        {subtitle && <Text style={sheet.copy}>{subtitle}</Text>}
        {children}
        <View style={input ? s.inputBottom : s.actions}>{footer}{trailing}</View>
      </ScrollView>
    </ReplayMask>
  );
}

export const sheet = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper },
  fill: { flex: 1 },
  hint: { ...fonts.regular(17), color: '#BDBDBF', lineHeight: 23, marginTop: 6 },
  copy: { ...fonts.regular(18, -0.15), color: '#FFF', lineHeight: 25, textAlign: 'center' },
});

const s = StyleSheet.create({
  watermark: { position: 'absolute', bottom: 10, right: -8 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 46, paddingHorizontal: 16, gap: 12 },
  back: { height: 44, width: 44, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FFFFFF20', backgroundColor: '#0002' },
  space: { width: 44 },
  track: { flex: 1, height: 3, backgroundColor: '#373739', borderRadius: 2, overflow: 'hidden' },
  progress: { height: 3, borderRadius: 2, experimental_backgroundImage: 'linear-gradient(90deg, #12E1B8, #08DBE6)' },
  heading: { ...fonts.semibold(18), flex: 1, textAlign: 'center', color: '#FFF' },
  scroll: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 22, paddingBottom: 12 },
  intro: { paddingHorizontal: 16, marginBottom: 24 },
  title: { ...fonts.regular(22, 0.1), color: '#FFF', lineHeight: 27 },
  options: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingLeft: 24, paddingRight: 16, paddingVertical: 12, gap: 12, borderRadius: 16 },
  picked: { backgroundColor: '#27282A' },
  label: { ...fonts.medium(17, -0.15), lineHeight: 23, color: '#FFF' },
  mark: { width: 26, height: 26, borderRadius: 14, borderWidth: 2, borderColor: '#5B5B5D' },
  box: { borderRadius: 5 },
  bottom: { paddingHorizontal: 24, paddingTop: 8, alignItems: 'flex-end', gap: 8 },
  action: { minHeight: 50, minWidth: '47%', gap: 20, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', experimental_backgroundImage: 'linear-gradient(95deg, #91F3DC, #80ECF2)' },
  next: { ...fonts.bold(17, 0.9), color: '#152124', textTransform: 'uppercase', flexShrink: 1 },
  dim: { opacity: 0.45 },
  white: { backgroundColor: '#FFF', minHeight: 50, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 30, justifyContent: 'center' },
  cta: { ...fonts.medium(18, -0.3), textAlign: 'center', color: paper },
  link: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  linkLabel: { ...fonts.medium(17), color: '#E8E8EA', textAlign: 'center' },
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%', opacity: 0.47 },
  brand: { ...fonts.bold(35, -1.55), color: '#FFF', flex: 1, textAlign: 'center' },
  photoBody: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 22, gap: 22 },
  photoTitle: { ...fonts.display(31, -0.85), textAlign: 'center', color: '#FFF', paddingHorizontal: 16 },
  input: { justifyContent: 'flex-start', gap: 38 },
  inputBottom: { marginTop: 'auto', paddingHorizontal: 16, paddingBottom: 8 },
  actions: { gap: 8, marginTop: 14 },
});
