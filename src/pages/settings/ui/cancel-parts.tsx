import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { ReplayMask } from '@/shared/ui/replay-mask';

import type { Change, ChangeMetric } from '../model/cancel-math';

/**
 * The pieces every screen of the cancel flow is built from: a heading, an
 * offer with its button under it, a pressable row for something to do, and
 * their own numbers, all unboxed and split by hairlines. All opaque: the screens cross-fade,
 * and an animated opacity over a `GlassView` leaves the glass drawn at full
 * strength under a fading page.
 */

/** The heading each screen opens with. */
export function Hero({ title, body }: { title: string; body?: string }) {
  return (
    <View style={styles.hero}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {body != null && <Text style={styles.body}>{body}</Text>}
    </View>
  );
}

/**
 * An offer in the place of cancelling: what it is, what it costs in the
 * store's own figures, the one button that takes it, and the terms under it.
 * A store's refusal is said under the button, in the app's words.
 */
export function OfferCard({
  title,
  body,
  note,
  cta,
  busy,
  terms,
  problem,
  onPress,
}: {
  title: string;
  body: string;
  /** A second line under the body: a saving, worked out from two store prices. */
  note?: string;
  cta: string;
  busy: boolean;
  terms?: string;
  problem: string | null;
  onPress: () => void;
}) {
  return (
    <View style={styles.offer}>
      <Text accessibilityRole="header" style={styles.offerTitle}>
        {title}
      </Text>
      <Text style={styles.offerBody}>{body}</Text>
      {note != null && <Text style={styles.offerNote}>{note}</Text>}
      <Action label={cta} onPress={onPress} disabled={busy} />
      {terms != null && <Text style={styles.terms}>{terms}</Text>}
      {problem != null && (
        <Text accessibilityLiveRegion="polite" style={styles.problem}>
          {problem}
        </Text>
      )}
    </View>
  );
}

/**
 * Something to do instead: a row the whole of which is the button, with what
 * it is about, a line saying what happens, and a chevron. With
 * `trailing` (a control of its own, such as the time picker) the card is not
 * pressable, so the control is never inside another button.
 */
export function ActionCard({
  title,
  caption,
  onPress,
  trailing,
}: {
  title: string;
  caption: string;
  onPress?: () => void;
  trailing?: ReactNode;
}) {
  const content = (
    <>
      <View style={styles.actionText}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionCaption}>{caption}</Text>
      </View>
      {trailing ?? <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={1.8} />}
    </>
  );
  if (trailing != null || onPress == null) return <View style={styles.action}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title + ', ' + caption}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

/** A plain line of the screen's own, between its cards. */
export function Line({ children }: { children: string }) {
  return <Text style={styles.line}>{children}</Text>;
}

/** What each of their numbers is called, and what its two ends were. */
const METRIC: Readonly<Record<ChangeMetric, { label: Key; from: Key; to: Key }>> = {
  pain: { label: 'cancel.better.pain', from: 'cancel.better.firstWeek', to: 'cancel.better.lastWeek' },
  calf: { label: 'cancel.better.calf', from: 'cancel.better.firstTest', to: 'cancel.better.latestTest' },
  arch: { label: 'cancel.better.arch', from: 'cancel.better.firstTest', to: 'cancel.better.latestTest' },
  balance: { label: 'cancel.better.balance', from: 'cancel.better.firstTest', to: 'cancel.better.latestTest' },
};

/**
 * Their own numbers, then and now: only what `yourChanges` found worth
 * quoting. Both figures in ink, as every value in the app is: colour never
 * says whether a number is good. Masked from recordings, as every screen with
 * pain or a test result on it is.
 */
export function ChangesCard({ changes }: { changes: readonly Change[] }) {
  const t = useT();
  const language = useLanguage();
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });

  return (
    <ReplayMask>
      <View style={styles.changes}>
        {changes.map((change, index) => {
          const words = METRIC[change.metric];
          const from = number.format(change.from);
          const to = number.format(change.to);
          return (
            <View
              key={change.metric}
              accessible
              accessibilityLabel={t('cancel.better.changeA11y', { label: t(words.label), from, to })}
              style={[styles.change, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator }]}>
              <Text style={styles.changeLabel}>{t(words.label)}</Text>
              <View style={styles.changeRow}>
                <View style={styles.changeEnd}>
                  <Text style={styles.changeFigure}>{from}</Text>
                  <Text style={styles.changeCaption}>{t(words.from)}</Text>
                </View>
                <HugeiconsIcon icon={ArrowRight02Icon} size={22} color={colors.text3} strokeWidth={2.2} />
                <View style={styles.changeEnd}>
                  <Text style={styles.changeFigure}>{to}</Text>
                  <Text style={styles.changeCaption}>{t(words.to)}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ReplayMask>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 8, paddingTop: 8 },
  title: { ...fonts.bold(32, -0.85), color: colors.text },
  body: { ...fonts.regular(17), color: colors.text2 },
  offer: { gap: 12, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  offerTitle: { ...fonts.bold(22, -0.45), color: colors.text },
  offerBody: { ...fonts.regular(17), color: colors.text },
  offerNote: { ...fonts.semibold(17), color: colors.text },
  terms: { ...fonts.regular(15), color: colors.text2 },
  problem: { ...fonts.semibold(15), color: colors.text },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: target.primary,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  actionText: { flex: 1, gap: 2 },
  actionTitle: { ...fonts.regular(17), color: colors.text },
  actionCaption: { ...fonts.regular(15), color: colors.text2 },
  pressed: { opacity: 0.6 },
  line: { ...fonts.regular(17), color: colors.text2 },
  changes: { gap: 0 },
  change: { gap: 8, paddingVertical: 14 },
  changeLabel: { ...fonts.semibold(17), color: colors.text },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  changeEnd: { flex: 1, gap: 2 },
  changeFigure: { ...fonts.bold(32, -0.85), color: colors.text },
  changeCaption: { ...fonts.regular(15), color: colors.text2 },
});
