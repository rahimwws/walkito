import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing, FadeIn, SlideInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

export const out = Easing.bezier(0.23, 1, 0.32, 1);
export const mint = '#85E6DD';
export const onMint = '#162828';
export const dim = ({ pressed }: { pressed: boolean }) => pressed && s.pressed;

export function Action({ label, onPress, disabled, arrow = false }: {
  label: string; onPress: () => void; disabled?: boolean; arrow?: boolean;
}) {
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const press = (to: number) => {
    if (!reduce) scale.set(withTiming(to, { duration: 110, easing: out }));
  };
  return (
    <Animated.View style={motion}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
        onPressIn={() => press(0.97)} onPressOut={() => press(1)} onPress={onPress}
        style={({ pressed }) => [s.button, (disabled || (reduce && pressed)) && s.pressed]}>
        <Text style={s.buttonLabel}>{label}</Text>
        {arrow && <HugeiconsIcon icon={ArrowUpRight01Icon} size={19} color="#FFFFFF" />}
      </Pressable>
    </Animated.View>
  );
}

export function Sheet({ title, onClose, visible = true, onDismiss, children }: {
  title: string; onClose: () => void; visible?: boolean; onDismiss?: () => void; children: ReactNode;
}) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const reduce = useReducedMotion();
  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none" onRequestClose={onClose} onDismiss={onDismiss}>
      <View style={[s.frame, { paddingTop: top + 12 }]}>
        <Animated.View entering={reduce ? undefined : FadeIn.duration(200)} style={s.scrim}>
          <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={onClose} />
        </Animated.View>
        <Animated.View style={s.sheet} accessibilityViewIsModal onAccessibilityEscape={onClose}
          entering={reduce ? undefined : SlideInDown.duration(360).easing(Easing.bezier(0.32, 0.72, 0, 1))}>
          <View style={s.handle} />
          <View style={s.header}>
            <Text style={s.title} accessibilityRole="header">{title}</Text>
            <Pressable accessibilityLabel={t('common.close')} accessibilityRole="button" onPress={onClose}
              style={({ pressed }) => [s.close, pressed && s.pressed]}>
              <Text style={s.closeLabel}>{t('common.close')}</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: Math.max(bottom + 6, 24) }} {...REPLAY_MASK}>
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  pressed: { opacity: 0.6 },
  button: { flexDirection: 'row', gap: 10, borderRadius: 50, paddingHorizontal: 24, paddingVertical: 10, minHeight: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: '#211D30' },
  buttonLabel: { ...fonts.medium(18, -0.4), flexShrink: 1, textAlign: 'center', color: '#FFFFFF' },
  frame: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: '#0008' },
  sheet: { flexShrink: 1, maxHeight: '100%', backgroundColor: '#FFFEFC', paddingHorizontal: 21, borderTopLeftRadius: 32, borderTopRightRadius: 32, borderCurve: 'continuous', overflow: 'hidden' },
  handle: { width: 38, height: 5, borderRadius: 5, backgroundColor: '#D1CFD9', marginVertical: 12, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  title: { ...fonts.bold(23, -0.7), flex: 1, color: '#201C32' },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  closeLabel: { ...fonts.regular(17, -0.4), color: '#201C32' },
});
