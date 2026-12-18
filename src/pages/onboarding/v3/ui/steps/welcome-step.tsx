import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setProfileEmail } from '@/entities/profile';
import { SignInSheet } from '@/features/sign-in';
import { fonts, ROUTINE_STILLS, v3Motion } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import type { V3StepProps } from '../step-props';

export function WelcomeStep({ next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const [signIn, setSignIn] = useState(false);
  const lastAdvance = useRef(0);
  const leaving = () => Date.now() - lastAdvance.current < v3Motion.timing.stepExit;
  const advance = () => {
    if (!canContinue || busy || leaving()) return;
    lastAdvance.current = Date.now();
    next();
  };
  return (
    <View style={s.fill}>
      <Image source={ROUTINE_STILLS.post_run} style={[StyleSheet.absoluteFill, s.picture]} accessible={false} />
      <View style={s.shade} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.scroll, { paddingTop: top + 8, paddingBottom: Math.max(bottom, 14) }]}>
        <Text style={s.wordmark}>{t('splash.wordmark')}</Text>
        <View style={s.spacer} />
        <Text accessibilityRole="header" style={s.headline}>{t('v3.welcome.title').replace(/[\[\]]/g, '')}</Text>
        <Text style={s.body}>{t('v3.welcome.sub')}</Text>
        <Pressable accessibilityRole="button" disabled={!canContinue || signIn || busy} onPress={advance}
          style={({ pressed }) => [s.start, (pressed || busy || !canContinue) && s.dim]}>
          <Text style={s.cta}>{t(busy ? 'onboarding.cta.checking' : 'v3.welcome.cta')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy || signIn}
          hitSlop={4}
          style={s.link}
          onPress={() => {
            if (leaving()) return;
            void Haptics.selectionAsync();
            track('sign_in_opened', { from: 'intro' });
            setSignIn(true);
          }}>
          <Text style={s.linkText} maxFontSizeMultiplier={1.4}>
            {t('v3.welcome.signIn')}
          </Text>
        </Pressable>
      </ScrollView>
      <SignInSheet
        visible={signIn}
        onClose={() => setSignIn(false)}
        onSignedIn={({ email }) => {
          if (leaving()) return;
          setSignIn(false);
          if (email != null) {
            setProfileEmail(email, 'onboarding');
            track('sign_in_completed', { method: 'email', status: 'signed-in' });
          }
          advance();
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  picture: { width: '100%', height: '95%' },
  shade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #0007, transparent 26%, #0004 45%, #000 85%)' },
  scroll: { flexGrow: 1, alignItems: 'flex-start', paddingHorizontal: 24 },
  wordmark: { ...fonts.bold(36, -1.8), color: '#FFF', alignSelf: 'center' },
  spacer: { flex: 1, minHeight: 120 },
  headline: { ...fonts.display(32, -0.9), color: '#FFF', maxWidth: 325 },
  body: { ...fonts.regular(18, -0.3), color: '#F2F2F3', lineHeight: 25, marginTop: 14, marginBottom: 28 },
  start: { minHeight: 50, justifyContent: 'center', paddingHorizontal: 28, borderRadius: 28, backgroundColor: '#FFF' },
  cta: { ...fonts.medium(18, -0.4), color: '#161616' },
  dim: { opacity: 0.65 },
  link: { minHeight: 44, justifyContent: 'center', marginTop: 2 },
  linkText: { ...fonts.medium(17, -0.4), color: '#F2F2F3' },
});
