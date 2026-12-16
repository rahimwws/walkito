import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById } from '@/entities/program';
import { colors, fonts, stepsFor } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { StepArtwork } from '@/shared/ui/step-photos';

import { RoundButton, TITLE_SCALE, ink } from './kit';

export type DayOneIntroProps = {
  visible: boolean;
  width: number;
  side?: ExerciseSide;
  /** The moves of the session, in order, and the seconds each one runs. */
  moves: readonly { exerciseId: string; seconds: number }[];
  onBegin: () => void;
  onClose: () => void;
};

export function DayOneIntro({ visible, moves, width, side, onBegin, onClose }: DayOneIntroProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  const steps = stepsFor(moves[0]?.exerciseId ?? '');
  const minutes = Math.max(1, Math.round(moves.reduce((sum, move) => sum + move.seconds, 0) / 60));
  return (
    <View style={styles.root} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.stage}>
          {steps != null && <StepArtwork steps={steps} index={0} width={width} side={side} />}
          <View style={styles.bar}>
            <RoundButton icon={Cancel01Icon} size={44} label={t('player.close.a11y')} onPress={onClose} />
          </View>
        </View>
        <Text style={styles.time}>{[t('firstRun.session.free'), t('session.minutes', { count: minutes }), t('player.detail.chipSeated')].join(' · ')}</Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={styles.title}>
          {t('player.dayOne.title')}
        </Text>
        <Text style={styles.lead}>{t('player.dayOne.body')}</Text>
        <View style={styles.card}>
          {moves.map((move, index) => {
            const seconds = Math.round(move.seconds);
            return (
              <View key={`${move.exerciseId}-${index}`} style={[styles.move, index > 0 && styles.moveRule]}>
                <Text style={styles.number}>{index + 1}</Text>
                <Text style={styles.moveName}>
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
        <Action play label={t('firstRun.session.start')} onPress={onBegin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90, backgroundColor: ink.page },
  bar: { position: 'absolute', top: 16, right: 18 },
  stage: { marginHorizontal: -24, marginBottom: 14, paddingTop: 20, paddingBottom: 8, minHeight: 60, alignItems: 'center' },
  body: { paddingHorizontal: 24, paddingBottom: 18, gap: 8 },
  time: { ...fonts.semibold(15), color: colors.accent },
  title: { ...fonts.bold(31, -0.8), color: ink.text },
  lead: { ...fonts.regular(17, -0.2), color: ink.grey },
  card: { paddingTop: 8 },
  number: { ...fonts.semibold(16), color: colors.accent, fontVariant: ['tabular-nums'], textAlign: 'center', paddingVertical: 6, width: 32, borderRadius: 16, overflow:'hidden', backgroundColor: colors.accentSoft },
  move: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  moveRule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: ink.rule },
  moveName: { ...fonts.semibold(17, -0.2), color: ink.text, flex: 1 },
  dose: { ...fonts.medium(16), color: ink.grey, fontVariant: ['tabular-nums'] },
  ruleTitle: { ...fonts.semibold(18, -0.25), color: ink.text },
  rule: { ...fonts.regular(17), color: ink.grey, marginTop: 6 },
  foot: { paddingHorizontal: 24, paddingTop: 8, backgroundColor: ink.page },
});
