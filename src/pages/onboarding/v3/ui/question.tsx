import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, derive, fonts } from '@/shared/config';
import { mix } from '@/shared/lib/color';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { BackSquare, Heading, SIDE, SlabButton, TopLine } from '@/shared/ui/ref-kit';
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
    <View pointerEvents={inactive ? 'none' : 'auto'} accessibilityState={{ disabled: inactive, busy }}>
      <SlabButton
        label={busy ? t('onboarding.cta.checking') : label}
        onPress={() => {
          if (!inactive) onPress();
        }}
        style={inactive && s.disabled}
      />
    </View>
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
        <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 1, now: at, max: of }}>
          <TopLine fraction={(at - 1) / (of - 1)} />
        </View>
        <View style={s.nav}>
          <BackSquare onPress={page.back} />
          {trailing}
        </View>
      </View>
      <ScrollView
        style={s.fill}
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Heading title={title} subtitle={subtitle} />
        <View style={[s.content, contentStyle]}>{children}</View>
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </ReplayMask>
  );
}

export function AnswerRow({
  label,
  lead,
  icon,
  selected,
  onPress,
  multi,
  caption,
}: {
  label: string;
  lead?: ReactNode;
  icon?: FluentName;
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
      {lead ?? (icon && <FluentIcon name={icon} size={30} />)}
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
          <BackSquare onPress={back} />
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
  title: { ...fonts.semibold(26, -0.2), lineHeight: 32, color: colors.text },
  body: { ...fonts.regular(17), lineHeight: 24, color: colors.text2 },
  center: { textAlign: 'center' },
});

const s = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: SIDE },
  nav: { marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 40 },
  scroll: { flexGrow: 1, paddingHorizontal: SIDE, paddingTop: 28, paddingBottom: 12 },
  content: { marginTop: 24, gap: 16, flexGrow: 1 },
  footer: { paddingHorizontal: SIDE, paddingTop: 4 },
  centered: { flexGrow: 1, paddingHorizontal: SIDE, paddingVertical: 16, justifyContent: 'center', alignItems: 'center' },
  disabled: { opacity: 0.45 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...fonts.semibold(17), color: colors.accent, textAlign: 'center' },
  row: {
    minHeight: 72,
    paddingVertical: 15,
    paddingHorizontal: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderWidth: 1,
    borderCurve: 'continuous',
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderColor: derive(colors.surface, (hex, scheme) =>
      mix(hex, scheme === 'dark' ? '#FFFFFF' : '#5940C7', scheme === 'dark' ? 0.12 : 0.09),
    ),
    boxShadow: '0 2px 8px rgba(64,48,140,0.06)',
  },
  rowSelected: { borderWidth: 2, borderColor: colors.accent, paddingHorizontal: 18, paddingVertical: 14 },
  rowLabel: { ...fonts.medium(17), lineHeight: 24, color: colors.text },
  pressed: { opacity: 0.75 },
  caption: { ...fonts.regular(15), lineHeight: 20, color: colors.text2 },
});
