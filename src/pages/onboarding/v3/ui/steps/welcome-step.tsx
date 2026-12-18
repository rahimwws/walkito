import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setProfileEmail } from '@/entities/profile';
import { SignInSheet } from '@/features/sign-in';
import { fonts, ROUTINE_STILLS, v3Motion } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { easeOut, Photograph, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

export function WelcomeStep({ next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const reduce = useReducedMotion();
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
      <Photograph source={ROUTINE_STILLS.post_run} style={s.picture} />
      <View style={s.shade} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.scroll, { paddingTop: top, paddingBottom: Math.max(bottom + 8, 22) }]}>
        <Text style={s.wordmark}>{t('splash.wordmark').toLowerCase()}</Text>
        <View style={s.spacer} />
        <Animated.View entering={reduce ? undefined : FadeInDown.delay(130).duration(540).easing(easeOut)}>
          <Text accessibilityRole="header" style={s.headline}>{t('firstLight.title')}</Text>
          <Text style={s.body}>{t('firstLight.welcome')}</Text>
          <View style={s.row}>
            <WhiteAction label={t('v3.welcome.cta')} disabled={!canContinue || signIn || busy} onPress={advance} />
            <Text style={s.time}>{t('firstLight.time')}</Text>
          </View>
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
        </Animated.View>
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
  fill: { flex: 1, backgroundColor: '#080908' },
  picture: { height: '78%' },
  shade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #0B0D0D60, transparent 28%, transparent 45%, #06090797 60%, #060806 77%)' },
  scroll: { flexGrow: 1, alignItems: 'flex-start', paddingHorizontal: 24 },
  wordmark: { ...fonts.semibold(32, -1.95), lineHeight: 44, color: '#FFF', alignSelf: 'center' },
  spacer: { flex: 1, minHeight: 120 },
  headline: { ...fonts.display(43, -2), lineHeight: 45, color: '#FFF' },
  body: { ...fonts.regular(18, -0.3), color: '#F2F2F3', maxWidth: 310, lineHeight: 25, marginTop: 15, marginBottom: 26 },
  row: { flexDirection: 'row', gap: 23, alignItems: 'center', flexWrap: 'wrap' },
  time: { ...fonts.regular(15, -0.25), color: '#C3C5C6' },
  link: { minHeight: 44, justifyContent: 'center', marginTop: 9 },
  linkText: { ...fonts.regular(15, -0.25), color: '#F2F2F3' },
});
