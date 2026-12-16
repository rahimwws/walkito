import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setProfileEmail } from '@/entities/profile';
import { SignInSheet } from '@/features/sign-in';
import { colors, fonts, stepsFor, v3Motion } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { MascotStill, waveRig } from '@/shared/ui/mascot';
import { SIDE, Wash } from '@/shared/ui/ref-kit';

import { Action, text } from '../question';
import type { V3StepProps } from '../step-props';

export function WelcomeStep({ next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const size = Math.min(width * 0.56, height * 0.265, 270);
  const [signIn, setSignIn] = useState(false);
  const lastAdvance = useRef(0);
  const leaving = () => Date.now() - lastAdvance.current < v3Motion.timing.stepExit;
  const advance = () => {
    if (!canContinue || busy || leaving()) return;
    lastAdvance.current = Date.now();
    next();
  };
  const examples = [stepsFor('fascia_stretch')?.[0].image, stepsFor('heel_raise_plain')?.[1].image];
  const rows = [
    [t('v3.intake.show'), t('v3.intake.tap')],
    [t('v3.intake.try'), t('v3.intake.seated')],
    [t('v3.intake.get'), t('v3.intake.daily')],
  ];
  return (
    <View style={s.fill}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        <View style={[s.hero, { height: top + size + 56 }]}>
          <Wash start={0.35} strength={0.7} />
          <View style={[s.stage, { width: size * 1.62, height: size }]}>
            <MascotStill rig={waveRig} size={size} surface={colors.surface} />
            {examples.map(
              (source, i) =>
                source && (
                  <Image key={i} source={source} style={[s.example, i ? s.front : s.behind]} resizeMode="cover" accessible={false} />
                ),
            )}
          </View>
        </View>
        <View style={s.body}>
          <Text accessibilityRole="header" style={text.title} maxFontSizeMultiplier={1.3}>
            {t('v3.intake.welcome')}
          </Text>
          <View style={s.rows}>
            {rows.map(([title, detail], i) => (
              <View key={title} style={s.row}>
                <View style={s.number}>
                  <Text style={s.digit}>{i + 1}</Text>
                </View>
                <View style={s.fill}>
                  <Text style={s.label} maxFontSizeMultiplier={1.4}>
                    {title}
                  </Text>
                  <Text style={s.detail} maxFontSizeMultiplier={1.4}>
                    {detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: Math.max(bottom, 12) }]}>
        <Action label={t('v3.welcome.cta')} onPress={advance} disabled={!canContinue || signIn} busy={busy} />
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
      </View>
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
  fill: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 },
  stage: { alignItems: 'flex-start', justifyContent: 'center', paddingLeft: '6%' },
  example: {
    position: 'absolute',
    borderRadius: 16,
    borderCurve: 'continuous',
    boxShadow: '0 3px 10px rgba(31,27,46,0.14)',
  },
  behind: { width: '24%', height: '39%', right: '9%', top: '10%' },
  front: { width: '18%', height: '29%', right: '2%', top: '38%' },
  body: { flexGrow: 1, paddingHorizontal: SIDE, paddingTop: 20, paddingBottom: 20 },
  rows: { flexGrow: 1, justifyContent: 'space-evenly', gap: 18, marginTop: 24 },
  row: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  number: {
    width: 32,
    height: 32,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: colors.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  digit: { ...fonts.semibold(19), color: colors.accent },
  label: { ...fonts.semibold(17), lineHeight: 24, color: colors.text },
  detail: { ...fonts.regular(15), lineHeight: 20, color: colors.text2 },
  footer: { paddingHorizontal: SIDE, paddingTop: 16, backgroundColor: colors.surface, boxShadow: '0 -2px 8px rgba(31,27,46,0.05)' },
  link: { minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  linkText: { ...fonts.medium(17), textAlign: 'center', color: colors.accent },
});
