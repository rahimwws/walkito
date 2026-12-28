import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exerciseById } from '@/entities/program';
import { formatProtocolDuration } from '@/entities/protocols';
import { isPilot } from '@/features/technique';
import { colors, fonts, stepsFor } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { ExerciseGuide, guideFor } from '@/shared/ui/exercise-guide';
import { StepArtwork } from '@/shared/ui/step-photos';

import { RoundButton, TITLE_SCALE, ink } from './kit';

export type DayOneIntroProps = {
  visible: boolean;
  title?: string;
  width: number;
  side?: ExerciseSide;
  sideText: string | null;
  /** The moves of the session, in order, and the seconds each one runs. */
  moves: readonly { exerciseId: string; seconds: number }[];
  onBegin: () => void;
  onClose: () => void;
};

export function DayOneIntro({ visible, title, moves, width, side, sideText, onBegin, onClose }: DayOneIntroProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  const firstId = moves[0]?.exerciseId ?? '';
  const steps = stepsFor(firstId);
  const guide = guideFor(firstId);
  const duration = formatProtocolDuration(t, moves.reduce((sum, move) => sum + move.seconds, 0));
  return (
    <View style={styles.root} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.stage}>
          {guide ? <ExerciseGuide id={firstId} guide={guide} width={width} side={side} />
            : steps != null && <StepArtwork steps={steps} index={0} width={width} side={isPilot(firstId) ? undefined : side} />}
          <View style={[styles.bar, { top: insets.top + 8 }]}>
            <RoundButton icon={Cancel01Icon} size={44} label={t('player.close.a11y')} onPress={onClose} />
          </View>
        </View>
        <Text style={styles.time}>{t('firstRun.session.free')}</Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={styles.title}>
          {title ?? t('relief.overview')}
        </Text>
        {sideText && <Text style={styles.lead}>{sideText}</Text>}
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
                  {formatProtocolDuration(t, seconds)}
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
      {insets.top > 0 && <View pointerEvents="none" style={[styles.wash, { height: insets.top + 20 }]} />}
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Action play label={t('quick.startDuration', { duration })} onPress={onBegin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90, backgroundColor: ink.page },
  bar: { position: 'absolute', right: 18 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, experimental_backgroundImage: 'linear-gradient(180deg, #37322EF5, #473E36D9 70%, #473E3600)' },
  stage: { marginHorizontal: -24, marginBottom: 14, paddingTop: 20, paddingBottom: 8, minHeight: 60, alignItems: 'center' },
  body: { paddingHorizontal: 24, paddingBottom: 18, gap: 8 },
  time: { ...fonts.semibold(17), color: colors.accent },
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
