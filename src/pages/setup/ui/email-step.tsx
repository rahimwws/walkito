import Mail01Icon from '@hugeicons/core-free-icons/Mail01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { Easing, FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { setProfileEmail } from '@/entities/profile';
import { colors as ink, fonts, meterColors, palette } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

/** Enough of an address to send to: something, an @, a dot after it. */
const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * "Send your plan to your email?" — once the plan is paid for.
 *
 * Optional (App Review 5.1.1(x)), and skipped when signing in gave a real
 * address: Google, an emailed code, or Apple when the address was not hidden
 * behind `@privaterelay.appleid.com`. The address is stored on the phone and beside the anonymous
 * account on the server (`setProfileEmail` → `save_email_contact`), which is
 * what lets the welcome and the first fortnight's emails reach a person who
 * never made an account. Asked after the purchase rather than before the
 * paywall: before it, every field is a reason to stop.
 */
export function EmailStep({ onDone }: { onDone: () => void }) {
  const scheme = useColorScheme();
  const colors = palette[scheme];
  const meter = meterColors[scheme];
  const t = useT();
  const [value, setValue] = useState('');
  const valid = LOOKS_LIKE_EMAIL.test(value.trim());

  const send = () => {
    if (!valid) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setProfileEmail(value.trim(), 'onboarding');
    track('setup_email_saved');
    onDone();
  };

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={0} style={styles.root}>
      <ScrollView contentContainerStyle={styles.top} keyboardShouldPersistTaps="handled" {...REPLAY_MASK}>
        <Animated.View
          entering={FadeInDown.duration(380)
            .easing(Easing.bezier(0.23, 1, 0.32, 1).factory())
            .reduceMotion(ReduceMotion.System)}
          style={[styles.badge, { backgroundColor: ink.accentSoft }]}>
          <HugeiconsIcon icon={Mail01Icon} size={28} color={ink.accent} strokeWidth={2} />
        </Animated.View>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('setup.email.title')}</Text>
        {/* The input is the field itself, padding and border included, with no
            wrapper of the same height around it: a fixed-height input inside
            a bordered box one border taller than its inside sat its text low on
            a phone. A bare UITextField centres its own text. */}
        <TextInput
          accessibilityLabel={t('setup.email.title')}
          value={value}
          onChangeText={setValue}
          placeholder={t('setup.email.placeholder')}
          placeholderTextColor={meter.unit}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="send"
          onSubmitEditing={send}
          selectionColor={ink.accent}
          style={[
            styles.field,
            {
              color: colors.foreground,
              backgroundColor: colors.card,
              borderColor: valid ? ink.accent : ink.separator,
            },
          ]}
        />
        <Text style={[styles.note, { color: meter.caption }]}>{t('setup.email.note')}</Text>
      </ScrollView>

      <View style={styles.bar}>
        <Action label={t('setup.email.send')} disabled={!valid} onPress={send} />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            Haptics.selectionAsync();
            track('setup_email_skipped');
            onDone();
          }}
          hitSlop={8}
          style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}>
          <Text style={[styles.laterText, { color: meter.caption }]}>{t('setup.skip')}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 16 },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...fonts.bold(30, -0.8) },
  field: {
    ...fonts.semibold(18, -0.2),
    minHeight: 58,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  note: fonts.regular(17),
  bar: { paddingTop: 12, gap: 4 },
  later: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  laterText: fonts.semibold(17, -0.2),
});
