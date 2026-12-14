import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';

import { SignInSheet } from '@/features/sign-in';
import { setProfileEmail } from '@/entities/profile';
import { v3MaxScale, v3Palette, v3Pastels, v3Size, v3Space, v3Type } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { waveRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3RadioRow } from '@/shared/ui/v3/radio-row';
import { toggleOption } from '@/shared/ui/v3/option-card';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

/**
 * Screen `goals`: the first screen of the app. Headspace's "Which goals should
 * we work toward together?": a coloured band with the character on it, a
 * rounded sheet with a centred question and "I want to…", one pill row per
 * goal with a round mark at its right, and one Continue. Any number of the six
 * may be chosen; Continue waits for one. The goal is the plan's: it is said
 * back on Home and on the week, and never sent to analytics. A returning user
 * signs in from the link under the button.
 */
export function GoalsStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const small = height < 740;
  const selected = listOf(answer);
  const [signIn, setSignIn] = useState(false);
  useV3ScreenTint('sky', true);
  const options = V3_QUESTIONS.goals.options;

  return (
    <>
      <V3Body
        fade={false}
        contentStyle={styles.content}
        footer={
          <>
            <V3Button label={t('firstRun.continue')} onPress={() => next()} disabled={selected.length === 0} loading={busy} />
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => {
                void Haptics.selectionAsync();
                track('sign_in_opened', { from: 'intro' });
                setSignIn(true);
              }}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <Text style={styles.linkLabel} maxFontSizeMultiplier={v3MaxScale.button}>
                {t('v3.welcome.signIn')}
              </Text>
            </Pressable>
          </>
        }>
        <View style={styles.band}>
          <V3MascotStage rig={waveRig} state="wave" size={small ? 96 : 128} surface={v3Pastels.sky} />
        </View>
        <View style={styles.sheet}>
          <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
            {t('firstRun.goals.title')}
          </Text>
          <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('firstRun.goals.sub')}
          </Text>
          <View style={styles.rows}>
            {options.map((option) => (
              <V3RadioRow
                key={option.value}
                multi
                label={option.label(t)}
                selected={selected.includes(option.value)}
                onPress={() => {
                  const chosen = toggleOption(selected, option.value, { multi: true });
                  if (chosen != null) setAnswer(chosen);
                }}
              />
            ))}
          </View>
        </View>
      </V3Body>
      <SignInSheet
        visible={signIn}
        onClose={() => setSignIn(false)}
        onSignedIn={({ email }) => {
          setSignIn(false);
          if (email != null) {
            setProfileEmail(email, 'onboarding');
            track('sign_in_completed', { method: 'email', status: 'signed-in' });
          }
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  band: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: v3Space.sm, backgroundColor: v3Pastels.sky },
  sheet: {
    marginTop: -v3Space.lg,
    paddingTop: v3Space.xl,
    paddingHorizontal: v3Space.gutter,
    gap: v3Space.sm,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.page,
  },
  title: { ...v3Type.title, color: v3Palette.ink, textAlign: 'center' },
  sub: { ...v3Type.body, color: v3Palette.inkMuted, textAlign: 'center' },
  rows: { gap: v3Space.sm + 2, marginTop: v3Space.md },
  link: { minHeight: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  linkLabel: { ...v3Type.caption, fontWeight: '500', color: v3Palette.inkMuted },
  pressed: { opacity: 0.6 },
});
