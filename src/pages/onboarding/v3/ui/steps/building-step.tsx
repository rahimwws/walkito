import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { v3Palette, v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Mascot, thinkingRig } from '@/shared/ui/mascot';
import { V3Progress } from '@/shared/ui/v3/progress';
import { V3Body } from '@/shared/ui/v3/screen';

import type { V3StepProps } from '../step-props';

/** The bar's three stops, and when the screen moves on. */
const STOPS: readonly { at: number; fill: number }[] = [
  { at: 80, fill: 0.4 },
  { at: 700, fill: 0.75 },
  { at: 1300, fill: 1 },
];
const DONE_MS = 1900;
const HERO = 180;

/**
 * The plan being put together: a beat between the last question and the
 * plan, which moves on by itself. Nothing is being computed; it is there so
 * the plan does not appear to have been waiting all along. Timers only, so
 * nothing runs once the screen has gone.
 *
 * PROVISIONAL placeholder.
 */
export function BuildingStep({ next }: V3StepProps) {
  const t = useT();
  const [fill, setFill] = useState(0);
  useEffect(() => {
    const timers = STOPS.map((stop) => setTimeout(() => setFill(stop.fill), stop.at));
    timers.push(setTimeout(() => next(), DONE_MS));
    return () => timers.forEach(clearTimeout);
  }, [next]);
  return (
    <V3Body title={t('onboarding.building.title')} subtitle={t('v3.building.body')} contentStyle={styles.content}>
      <View style={styles.hero}>
        <Mascot rig={thinkingRig} size={HERO} surface={v3Palette.page} />
      </View>
      <V3Progress value={fill} accessibilityLabel={t('onboarding.building.title')} />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.xl },
  hero: { alignItems: 'center', marginTop: v3Space.xl },
});
