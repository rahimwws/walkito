import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { plansAsked } from '@/entities/purchase';
import { useProgramme } from '@/entities/programme';
import { DoctorWarningHost } from '@/features/doctor-warning';
import { PaywallWall, ProgrammeWall } from '@/pages/offer';
import { palette } from '@/shared/config';
import { useColorScheme } from '@/shared/lib/theme';

const IN_MS = 520;

export function ProgrammeOverlay() {
  const focused = useIsFocused();
  const programme = useProgramme();
  if (!focused || !programme) return null;
  return (
    <>
      <DoctorWarningHost />
      <ProgrammeWall programme={programme} />
    </>
  );
}
/** Raised by a tap, it waits a beat: whatever the tap was on (a sheet, the
 * plan) may still be going, and one modal presenting while another is still
 * up does not show on iOS. A launch onto it (the development preview) has
 * nothing to wait for and presents at once. */
const PRESENT_AFTER_MS = 360;

/**
 * The plans over Home, for somebody who said "Not now" on the paywall and is
 * looking around: raised by a tap on something locked (`askForPlans`), or
 * once, on its own, after Day 1 (`after_day1`). The same plans at the same
 * prices (`PaywallWall`), carrying on from the day they have done.
 *
 * Nothing else is offered here: no second price and no deadline. An offer
 * that appears because the first was turned down is what App Review rejects
 * under Guideline 5.6, and a countdown is not a reason anybody trusts.
 *
 * Still a hard paywall: nothing locked opens without buying. "Not now", the
 * close and Android's back put the plans down (`onClose`) and leave them where
 * they were. Buying or restoring makes `entitled` true, the root stops
 * rendering this and Home is theirs. A modal rather than a route, so Home
 * stays mounted under it and is there the moment the purchase lands.
 */
export function OfferWall({ onClose }: { onClose: () => void }) {
  return useIsFocused() ? <PlansModal onClose={onClose} /> : null;
}

function PlansModal({ onClose }: { onClose: () => void }) {
  const scheme = useColorScheme();
  const [mounted, setMounted] = useState(() => !plansAsked());
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!mounted) {
      const timer = setTimeout(() => setMounted(true), PRESENT_AFTER_MS);
      return () => clearTimeout(timer);
    }
    const frame = requestAnimationFrame(() => {
      progress.value = withTiming(1, {
        duration: IN_MS,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [mounted, progress]);

  const fade = useAnimatedStyle(() => ({ opacity: progress.value }));

  if (!mounted) return null;

  return (
    <Modal transparent animationType="none" visible statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette[scheme].background }, fade]}>
        <PaywallWall onClose={onClose} />
      </Animated.View>
    </Modal>
  );
}
