import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { SIDE } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { V3StepProps } from './step-props';

export function Action({
  label,
  onPress,
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  const t = useT();
  const inactive = disabled || busy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: inactive, busy }} disabled={inactive}
      onPress={onPress} style={({ pressed }) => [s.action, (pressed || inactive) && s.disabled]}>
      <Text style={s.cta}>{busy ? t('onboarding.cta.checking') : label}</Text>
      <HugeiconsIcon icon={ArrowRight01Icon} size={22} color="#162828" strokeWidth={2} />
    </Pressable>
  );
}

export function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={4}
      style={({ pressed }) => [s.link, pressed && s.disabled]}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}>
      <Text style={s.linkText} maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

function Back({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={onPress} style={s.back}>
      <HugeiconsIcon icon={ArrowLeft01Icon} size={20} color={colors.text} strokeWidth={2} />
    </Pressable>
  );
}

export function Question({
  page,
  title,
  subtitle,
  children,
  footer,
  contentStyle,
  trailing,
  backdrop,
}: {
  page: V3StepProps;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  trailing?: ReactNode;
  backdrop?: ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const { at, of } = page.position;
  return (
    <ReplayMask style={[s.fill, { paddingTop: top + 4, paddingBottom: Math.max(bottom, 16) }]}>
      {backdrop}
      <View style={s.header}>
        <Back onPress={page.back} />
        <View style={s.track} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: at, max: of }}>
          <View style={[s.progress, { width: `${100 * at / Math.max(1, of)}%` }]} />
        </View>
        {trailing}
      </View>
      <ScrollView
        style={s.fill}
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={s.title} accessibilityRole="header">{title}</Text>
        {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
        <View style={[s.content, contentStyle]}>{children}</View>
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </ReplayMask>
  );
}

export function AnswerRow({
  label,
  lead,
  selected,
  onPress,
  multi,
  caption,
}: {
  label: string;
  lead?: ReactNode;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
  caption?: string;
}) {
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [s.row, selected && s.rowSelected, pressed && s.pressed]}>
      {lead}
      <View style={s.fill}>
        <Text style={s.rowLabel} maxFontSizeMultiplier={1.4}>
          {label}
        </Text>
        {caption && (
          <Text style={s.caption} maxFontSizeMultiplier={1.4}>
            {caption}
          </Text>
        )}
      </View>
      <View style={[s.check, multi && s.square, selected && s.mark]}>
        {selected && <HugeiconsIcon icon={Tick02Icon} size={15} color="#172729" strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

export function Interlude({
  children,
  footer,
  back,
  backdrop,
  contentStyle,
}: {
  children: ReactNode;
  footer: ReactNode;
  back?: () => void;
  backdrop?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ReplayMask style={[s.fill, { paddingTop: top + 4, paddingBottom: Math.max(bottom, 16) }]}>
      {backdrop}
      {back && (
        <View style={s.header}>
          <Back onPress={back} />
        </View>
      )}
      <ScrollView style={s.fill} contentContainerStyle={[s.centered, contentStyle]} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      <View style={s.footer}>{footer}</View>
    </ReplayMask>
  );
}

export const text = StyleSheet.create({
  title: { ...fonts.display(31, -1), lineHeight: 37, color: colors.text },
  body: { ...fonts.regular(17), lineHeight: 24, color: colors.text2 },
  center: { textAlign: 'center' },
});

const s = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: SIDE, flexDirection: 'row', alignItems: 'center', minHeight: 50, gap: 16 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.text3, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.separator },
  progress: { height: 3, borderRadius: 2, backgroundColor: '#85E6DD' },
  title: { ...fonts.regular(23, -0.55), color: colors.text },
  subtitle: { ...fonts.regular(17, -0.35), lineHeight: 23, marginTop: 9, color: colors.text2 },
  action: { minHeight: 50, borderRadius: 27, paddingHorizontal: 21, backgroundColor: '#85E6DD', gap: 12, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', justifyContent: 'center' },
  cta: { ...fonts.medium(18, -0.4), color: '#162828', flexShrink: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: SIDE, paddingTop: 28, paddingBottom: 12 },
  content: { marginTop: 24, gap: 5, flexGrow: 1 },
  footer: { paddingHorizontal: SIDE, paddingTop: 4 },
  centered: { flexGrow: 1, paddingHorizontal: SIDE, paddingVertical: 16, justifyContent: 'center', alignItems: 'center' },
  disabled: { opacity: 0.45 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...fonts.medium(17), color: colors.text, textAlign: 'center' },
  row: { minHeight: 66, paddingVertical: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 12 },
  rowSelected: { backgroundColor: colors.surface2 },
  rowLabel: { ...fonts.regular(18, -0.35), lineHeight: 24, color: colors.text },
  check: { width: 22, height: 22, borderWidth: 1.5, borderColor: colors.text3, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  square: { borderRadius: 5 },
  mark: { backgroundColor: '#85E6DD', borderColor: '#85E6DD' },
  pressed: { opacity: 0.75 },
  caption: { ...fonts.regular(17), lineHeight: 22, color: colors.text2 },
});
