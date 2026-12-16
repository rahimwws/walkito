import SquareLock02Icon from '@hugeicons/core-free-icons/SquareLock02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import {
  connectHealth,
  SUMMARY_FIELDS,
  healthAvailable,
  type HealthOutcome,
  type HealthSummary,
} from '@/entities/health';
import { fonts, meterColors, palette } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { Action } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

/** The figures we ask for, in the order Apple's own sheet lists them — only
 * the ones this platform's store is asked for (`SUMMARY_FIELDS`): Health
 * Connect gets steps alone. */
const ROWS = (
  [
    { key: 'steps', label: 'onboarding.health.steps', emoji: 'foot' },
    { key: 'calories', label: 'onboarding.health.calories', emoji: 'fire' },
    { key: 'heartRate', label: 'onboarding.health.heartRate', emoji: 'heart' },
  ] as const
).filter((row) => (SUMMARY_FIELDS as readonly string[]).includes(row.key));

export type HealthStepProps = {
  /** Reflected back so the ask is addressed to a person, not to a user. */
  name: string;
  summary: HealthSummary | null;
  onConnected: (summary: HealthSummary) => void;
  /** Leaving the screen. The page keeps its shared button bar off this screen
   * entirely, so the forward action has to live here. */
  onNext: () => void;
  /** "Skip", under the button: on to the next screen without asking the system. */
  onSkip: () => void;
};

export function HealthStep({ name, summary, onConnected, onNext, onSkip }: HealthStepProps) {
  const scheme = useColorScheme();
  const colors = palette[scheme];
  const meter = meterColors[scheme];
  const t = useT();

  const [busy, setBusy] = useState(false);
  /** How the last attempt went, so the status line can say which of the four
   * things happened. Null until the button has been pressed once. */
  const [outcome, setOutcome] = useState<HealthOutcome | null>(null);
  const available = healthAvailable();
  const connected = summary != null;

  /**
   * The one line under the readings, in the slot the unavailable notice
   * already owned.
   *
   * A decline and an empty account used to be the same three nulls and the
   * same silence. They are different facts and the user can act on one of
   * them, so they say different things — in the same element, at the same
   * size, in the same place.
   */
  const status =
    !available
      ? t('onboarding.health.unavailable')
      : outcome === 'declined'
        ? t('onboarding.health.declined')
        : outcome === 'empty'
          ? t('onboarding.health.empty')
          : null;

  const connect = async () => {
    if (busy || connected) return;
    setBusy(true);
    // Apple never reports which read scopes were denied, so "asked" is all we
    // can know. The read that follows is what actually decides whether we got
    // anything, and nulls are a perfectly good answer.
    const result = await connectHealth();
    setBusy(false);
    setOutcome(result.outcome);
    // Success is for a connection that produced something. A decline gets an
    // acknowledgement, not a celebration — the screen is about to tell the user
    // their plan works without it, and a triumphant buzz under that reads as
    // the app not having listened.
    Haptics.notificationAsync(
      result.outcome === 'ready'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning,
    );
    onConnected(result.summary);
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false} {...REPLAY_MASK}>
      <Text style={[styles.title, { color: colors.foreground }]}>
        {name.trim().length > 0
          ? t('onboarding.health.askNamed', { name: name.trim() })
          : t('onboarding.health.ask')}
      </Text>
      <Text style={[styles.blurb, { color: meter.caption }]}>
        {t(Platform.OS === 'android' ? 'onboarding.health.askBlurbAndroid' : 'onboarding.health.askBlurb')}
      </Text>

      <View style={styles.card}>
        {ROWS.map((row, i) => {
          const value = summary?.[row.key] ?? null;
          return (
            <View
              key={row.key}
              style={[
                styles.row,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: meter.track },
              ]}>
              <FluentIcon name={row.emoji} size={24} />
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>{t(row.label)}</Text>
              {/* Before connecting this column is empty rather than showing a
                  zero — a zero is a reading, and we have not taken one. */}
              {connected && (
                <Animated.Text
                  entering={FadeIn.duration(260).reduceMotion(ReduceMotion.System)}
                  style={[styles.rowValue, { color: value == null ? meter.unit : colors.foreground }]}>
                  {value == null
                    ? t('onboarding.health.notShared')
                    : formatValue(t, row.key, value)}
                </Animated.Text>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Action
          label={
            busy
              ? t(Platform.OS === 'android' ? 'onboarding.health.openingAndroid' : 'onboarding.health.opening')
              : t('onboarding.cta.continue')
          }
          onPress={connected || outcome != null || !available ? onNext : connect}
          disabled={busy}
        />
        {!connected && outcome == null && available && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              Haptics.selectionAsync();
              onSkip();
            }}
            disabled={busy}
            hitSlop={8}
            style={({ pressed }) => [styles.skip, pressed && { opacity: 0.6 }]}>
            <Text style={[styles.skipText, { color: meter.caption }]}>{t('setup.skip')}</Text>
          </Pressable>
        )}
        <View style={styles.promise}>
          <HugeiconsIcon icon={SquareLock02Icon} size={19} color={meter.caption} strokeWidth={2} />
          <Text style={[styles.promiseText, { color: meter.caption }]}>
            {t('onboarding.health.promise')}
          </Text>
        </View>
        {status != null && (
          <Text style={[styles.promiseText, { color: meter.unit, textAlign: 'center' }]}>
            {status}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

function formatValue(
  t: Translate,
  key: (typeof ROWS)[number]['key'],
  value: number,
): string {
  if (key === 'steps') {
    return value >= 1000
      ? t('onboarding.health.thousands', { value: (value / 1000).toFixed(1) })
      : String(value);
  }
  if (key === 'calories') return t('onboarding.health.kcal', { value });
  return t('onboarding.health.bpm', { value });
}

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 1,
    gap: 12,
    paddingTop: 8,
  },
  title: {
    ...fonts.bold(30, -0.8),
  },
  blurb: {
    ...fonts.regular(19),
  },
  card: { paddingVertical: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 58,
    paddingVertical: 10,
  },
  rowLabel: {
    flex: 1,
    ...fonts.semibold(17),
  },
  rowValue: { ...fonts.medium(17), flexShrink: 1, maxWidth: '48%', textAlign: 'right' },
  actions: {
    marginTop: 'auto',
    // Clear of the home indicator. Pinned flush to the bottom the promise read
    // as a caption falling off the screen rather than as part of the ask.
    marginBottom: 4,
    gap: 10,
  },
  skip: { alignItems: 'center', paddingVertical: 10 },
  skipText: fonts.semibold(17, -0.2),
  promise: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  promiseText: { ...fonts.regular(17), flexShrink: 1 },
});
