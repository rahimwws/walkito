import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import Chair01Icon from '@hugeicons/core-free-icons/Chair01Icon';
import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById } from '@/entities/program';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Chip } from '@/shared/ui/chip';

import { Capsule, MoveCircle, RoundButton, SIDE, TITLE_SCALE, cardStyle, ink } from './kit';

export type DayOneIntroProps = {
  visible: boolean;
  /** The moves of the session, in order, and the seconds each one runs. */
  moves: readonly { exerciseId: string; seconds: number }[];
  onBegin: () => void;
  onClose: () => void;
};

/**
 * The first screen of the first session ever: what it is, the two moves in
 * the order they come, the pain rule read in place, and one button.
 *
 * It takes the place of the pain rule's sheet, which stood over the first
 * move with the clock held and one button to get rid of it. Here the same rule
 * is part of the page, in a card under the moves, and "Begin" starts the
 * count-in; the close on the corner leaves without starting.
 */
export function DayOneIntro({ visible, moves, onBegin, onClose }: DayOneIntroProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  const minutes = Math.max(1, Math.round(moves.reduce((sum, move) => sum + move.seconds, 0) / 60));
  return (
    <View style={styles.root} accessibilityViewIsModal>
      <View style={[styles.bar, { paddingTop: Math.max(insets.top, 12) }]}>
        <RoundButton icon={Cancel01Icon} label={t('player.close.a11y')} onPress={onClose} />
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={styles.title}>
          {t('player.dayOne.title')}
        </Text>
        <Text style={styles.lead}>{t('player.dayOne.body')}</Text>
        <View style={styles.chips}>
          <Chip icon={Clock01Icon} label={t('session.minutes', { count: minutes })} />
          <Chip icon={Chair01Icon} label={t('player.detail.chipSeated')} />
        </View>

        <View style={styles.card}>
          {moves.map((move, index) => {
            const seconds = Math.round(move.seconds);
            return (
              <View key={`${move.exerciseId}-${index}`} style={[styles.move, index > 0 && styles.moveRule]}>
                <MoveCircle exerciseId={move.exerciseId} size={56} />
                <Text style={styles.moveName} numberOfLines={2}>
                  {exerciseById(move.exerciseId).title}
                </Text>
                <Text style={styles.dose}>
                  {seconds >= 60 ? t('quick.minutes', { count: Math.round(seconds / 60) }) : t('quick.seconds', { count: seconds })}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.ruleTitle}>
            {t('player.painRule.title')}
          </Text>
          <Text style={styles.rule}>{t('player.painRule.body')}</Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Capsule label={t('player.dayOne.begin')} onPress={onBegin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90, backgroundColor: ink.page },
  bar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: SIDE, paddingBottom: 4 },
  body: { paddingHorizontal: SIDE, paddingTop: 8, paddingBottom: 24, gap: 16 },
  title: { ...fonts.heavy(34, -0.8), color: ink.text },
  lead: { ...fonts.regular(19), color: ink.grey, lineHeight: 26 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { ...cardStyle, paddingHorizontal: 18, paddingVertical: 8 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  moveRule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: ink.rule },
  moveName: { ...fonts.bold(20, -0.2), color: ink.text, flex: 1 },
  dose: { ...fonts.semibold(17), color: ink.grey, fontVariant: ['tabular-nums'] },
  ruleTitle: { ...fonts.bold(20, -0.2), color: ink.text, marginTop: 10 },
  rule: { ...fonts.regular(19), color: ink.text, lineHeight: 26, marginTop: 6, marginBottom: 12 },
  foot: { paddingHorizontal: SIDE, paddingTop: 8, backgroundColor: ink.page },
});
