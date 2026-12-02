import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3MaxScale, v3Palette, v3Pastels, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { celebrateRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Confetti } from '@/shared/ui/v3/confetti';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3PlanCard } from '@/shared/ui/v3/plan-card';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { moved } from '../../../model/story';
import type { V3StepProps } from '../step-props';

const HERO = 222;
/** Below this window height (an iPhone SE) the mascot is smaller. */
const SHORT_WINDOW = 740;
/** The stamp lands on the card this long after the screen is up. */
const STAMP_AT_MS = 350;
const STAMPS = 3;
const TOTAL = 4;

/**
 * The celebration (spec C17): the mascot, one burst of confetti, the third
 * stamp on the plan card. It says "First move, done." when she did the move
 * and "Foot check, done." when she only did the checks. Nothing loops;
 * nothing is written.
 */
export function RewardStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const did = moved(answers);
  const name = typeof answers.name === 'string' ? answers.name.trim() : '';
  useV3ScreenTint('butter', { full: true });

  useEffect(() => {
    const timer = setTimeout(() => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), STAMP_AT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <V3Body
      fadeTo={v3Pastels.butter}
      footer={<V3Button label={t('v3.reward.cta')} onPress={() => next()} loading={busy} />}>
      <V3Confetti originY={0.27} />
      <View style={styles.hero}>
        <V3MascotStage rig={celebrateRig} state="celebrate" size={height < SHORT_WINDOW ? HERO * 0.75 : HERO} surface={v3Pastels.butter} />
      </View>
      <V3Display text={did ? t('v3.reward.title') : t('v3.reward.titleChecks')} align="center" />
      <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
        {did ? t('v3.reward.sub') : t('v3.reward.subChecks')}
      </Text>
      <V3PlanCard
        title={name === '' ? t('v3.card.title') : t('v3.card.titleNamed', { name })}
        subtitle={t('v3.stamp.count', { count: STAMPS, total: TOTAL })}
        earned={STAMPS}
        landing={STAMPS}
        stampLabel={t('v3.stamp.a11y')}
        style={styles.card}
      />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: v3Space.sm },
  sub: { ...v3Type.body, color: v3Palette.ink, textAlign: 'center' },
  card: { marginTop: v3Space.lg },
});
