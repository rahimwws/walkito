import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EXERCISES_BY_ID,
  exerciseById,
  exerciseEquipment,
  formatExerciseDose,
  libraryDose,
  inLibrary,
  markCantDo,
  planMeta,
  swapFor,
  type CantDoReason,
} from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { isPilot, TechniquePreview } from '@/features/technique';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { strengthLabel, useStrengthVersion } from '@/shared/lib/strength';
import { CantDoReasons, StepList, stepsOf } from '@/widgets/session-player';
import { useIntake } from '@/entities/profile';
import { guideFor } from '@/shared/ui/exercise-guide';
import { StepStrip } from '@/shared/ui/step-photos';

import { ExerciseStart } from './exercise-start';

const TITLE_SCALE = 2;

const SIDE = 24;

export function ExerciseSheetPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const t = useT();
  const side = useIntake()?.side;
  const [asking, setAsking] = useState(false);
  const [saved, setSaved] = useState(false);
  const [alternative, setAlternative] = useState<string | null>(null);
  useStrengthVersion();

  if (id == null || !Object.hasOwn(EXERCISES_BY_ID, id)) return null;
  const exercise = exerciseById(id);
  const technique = isPilot(id) || !!guideFor(id);
  const meta = planMeta(id);
  const equipment = exerciseEquipment(id);
  const dose = libraryDose(exercise);
  const amount = dose && formatExerciseDose(t, id, dose);
  const strength = dose && strengthLabel(t, id, dose);

  const pick = (reason: CantDoReason) => {
    markCantDo(id, reason);
    track('exercise_cant_do', { exercise: id, reason: reason === 'hurts' ? 'other' : reason });
    setAlternative(swapFor(id));
    setAsking(false);
    setSaved(true);
  };

  const details = (canStart: boolean) => {
    const facts = [
      strength ?? (amount == null || canStart ? amount : t('quick.exampleDose', { dose: amount })),
      ...equipment.map((item) => t(`settings.equipment.${item}`)),
    ].filter(Boolean).join(' · ');
    return (
      <ScrollView
        contentContainerStyle={{ paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.bar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            hitSlop={4}
            onPress={() => {
              void Haptics.selectionAsync();
              router.back();
            }}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <HugeiconsIcon icon={Cancel01Icon} size={24} color={colors.text} strokeWidth={2} />
          </Pressable>
        </View>

        <View style={styles.top}>
          <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
            {exercise.title}
          </Text>
          {facts.length > 0 && <Text style={styles.facts}>{facts}</Text>}
        </View>

        {technique ? <TechniquePreview key={id} id={id} width={width} side={side} canStart={canStart} />
          : <StepStrip exerciseId={id} side={side} gutter={SIDE} style={styles.strip} />}

        <View style={styles.body}>
          {!technique && <>
            <Text accessibilityRole="header" style={styles.section}>{t('player.sheet.stepsTitle')}</Text>
            <StepList steps={stepsOf(exercise.cue)} />
          </>}

          {exercise.rationale.length > 0 && (
            <>
              <View style={styles.rule} />
              <Text accessibilityRole="header" style={styles.section}>
                {t('quick.whyTitle')}
              </Text>
              <Text style={styles.why}>{exercise.rationale}</Text>
            </>
          )}

          <View style={styles.rule} />
          {saved ? (
            <View style={styles.ask} accessibilityLiveRegion="polite">
              <Text style={styles.saved}>{t('player.sheet.saved')}</Text>
              {alternative != null && (
                <Text style={styles.why}>{t('quick.alternative', { move: exerciseById(alternative).title })}</Text>
              )}
            </View>
          ) : asking ? (
            <View style={styles.ask}>
              <Text accessibilityRole="header" style={styles.section}>
                {t('player.sheet.cantDoTitle')}
              </Text>
              <CantDoReasons equipment={equipment} onPick={pick} />
              <Pressable
                accessibilityRole="button"
                onPress={() => setAsking(false)}
                style={({ pressed }) => [styles.text, pressed && styles.pressed]}>
                <Text style={styles.textQuiet}>{t('common.cancel')}</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void Haptics.selectionAsync();
                setAsking(true);
              }}
              style={({ pressed }) => [styles.cantDo, pressed && styles.pressed]}>
              <Text style={styles.textLabel}>{t(meta == null ? 'player.cantDo.button' : 'quick.findSwap')}</Text>
              <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.accent} strokeWidth={2} />
            </Pressable>
          )}
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, 20) }]}>
      {dose && inLibrary(id)
        ? <ExerciseStart key={id} exercise={exercise} dose={dose}>{details}</ExerciseStart>
        : details(false)}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: SIDE - 10, paddingTop: 14 },
  top: { paddingHorizontal: SIDE, marginBottom: 16 },
  strip: { flexGrow: 0 },
  title: { ...fonts.display(32, -1.2), color: colors.text },
  facts: { ...fonts.regular(17), color: colors.text2, marginTop: 8 },
  body: { paddingHorizontal: SIDE, paddingTop: 28, gap: 12 },
  section: { ...fonts.display(22, -0.7), color: colors.text },
  why: { ...fonts.regular(17), color: colors.text2 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator, marginVertical: 12 },
  ask: { gap: 4 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  text: { minHeight: 48, justifyContent: 'center' },
  cantDo: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  textLabel: { ...fonts.semibold(17), color: colors.accent, flex: 1 },
  textQuiet: { ...fonts.regular(17), color: colors.text2 },
  pressed: { opacity: 0.55 },
  saved: { ...fonts.regular(17), color: colors.text },
});
