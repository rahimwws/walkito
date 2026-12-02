import Infinity01Icon from '@hugeicons/core-free-icons/Infinity01Icon';
import Stairs01Icon from '@hugeicons/core-free-icons/Stairs01Icon';
import YogaMatIcon from '@hugeicons/core-free-icons/YogaMatIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { v3Fonts, v3MaxScale, v3Palette, v3Space } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { idleRig, thumbsUpRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import type { V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { toggleOption } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { equipmentEnd } from '../../model/equipment';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';
import { CAskSheet } from './c-ask-sheet';
import { CDisc, CTile } from './c-tile';

const REPLY_MS = 700;
const STACK_FROM_SCALE = 1.2;
const DISC = 52;

const PICTURES: Readonly<Record<string, ReactNode>> = {
  towel: <HugeiconsIcon icon={YogaMatIcon} size={28} color={v3Palette.ink} strokeWidth={1.6} />,
  step: <HugeiconsIcon icon={Stairs01Icon} size={28} color={v3Palette.ink} strokeWidth={1.6} />,
  band: <HugeiconsIcon icon={Infinity01Icon} size={28} color={v3Palette.ink} strokeWidth={1.6} />,
  ball: <FluentIcon name="softball" size={30} />,
  pillow: <FluentIcon name="bed" size={30} />,
};

/**
 * What she has at home (spec C22): five tiles, any number ticked, and no
 * "none" row to scroll to. The button carries the empty answer: with nothing
 * ticked it says "None of these" and writes `['none']`, with something
 * ticked it says "Next". The mascot answers for 700 ms, then the step moves
 * on. Nobody is told they need to buy anything.
 */
export function EquipmentStep({ answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const { fontScale } = useWindowDimensions();
  const selected = listOf(answer).filter((value) => value !== 'none');
  const stage = useRef<V3MascotStageHandle>(null);
  const leaving = useRef(false);
  const tiles = (V3_QUESTIONS.equipment?.options ?? []).filter((option) => option.value !== 'none');
  const stacked = fontScale > STACK_FROM_SCALE;

  const go = () => {
    if (leaving.current) return;
    leaving.current = true;
    const end = equipmentEnd(selected);
    setAnswer(end.answer);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    stage.current?.react(
      { rig: thumbsUpRig, state: 'happy', line: end.none ? t('v3.equipment.replyNone') : t('v3.equipment.replySome'), ms: REPLY_MS },
      () => next({ equipment: end.answer }),
    );
  };

  return (
    <CAskSheet
      rig={idleRig}
      line={t('onboarding.equipment.title')}
      stageRef={stage}
      footer={
        <V3Button
          label={selected.length === 0 ? t('v3.equipment.ctaNone') : t('v3.chrome.next')}
          onPress={go}
          loading={busy}
          haptic="none"
        />
      }>
      <View style={styles.grid}>
        {tiles.map((option) => {
          const on = selected.includes(option.value);
          return (
            <View key={option.value} style={[styles.cell, stacked && styles.full]}>
              <CTile
                label={option.label(t)}
                selected={on}
                multi
                onPress={() => {
                  if (leaving.current) return;
                  setAnswer(toggleOption(selected, option.value, { multi: true }) ?? selected);
                }}
                style={styles.tile}>
                <View style={styles.inside}>
                  <CDisc size={DISC}>{PICTURES[option.value]}</CDisc>
                  <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>
                    {option.label(t)}
                  </Text>
                </View>
              </CTile>
            </View>
          );
        })}
      </View>
    </CAskSheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.sm + 2 },
  cell: { width: '48.5%', minHeight: 112 },
  full: { width: '100%' },
  tile: { flex: 1 },
  inside: { alignItems: 'center', gap: v3Space.sm, paddingVertical: v3Space.xs },
  label: { ...v3Fonts.semibold(19), textAlign: 'center', color: v3Palette.ink },
});
