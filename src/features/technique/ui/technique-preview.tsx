import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  cancelAnimation, Easing, runOnJS, useAnimatedReaction, useDerivedValue, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { HEEL_RAISE_TEMPO } from '@/entities/program';
import { colors, fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { MotionStage } from '@/shared/ui/motion-stage';
import { sheet, tones } from '@/shared/ui/workout';

import { exampleFor, sampleAt } from '../model/example';
import type { Id } from '../model/motion';
import { PilotArt, registeredPilot } from './pilot-art';

export function TechniquePreview({ id, width, active = true }: { id: Id; width: number; active?: boolean }) {
  const t = useT();
  const focused = useIsFocused();
  const steps = stepsFor(id) ?? [];
  const sequence = useMemo(() => exampleFor(id, HEEL_RAISE_TEMPO), [id]);
  const total = sequence.reduce((sum, item) => sum + item.seconds, 0);
  const ready = useMemo(() => registeredPilot(id, steps), [id, steps]);
  const [reduced, setReduced] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [selected, setSelected] = useState<number | null>(0);
  const [segment, setSegment] = useState(0);
  const position = useSharedValue(0);
  const part = sequence[segment] ?? sequence[0];
  const index = selected ?? part.cue;
  const playingSample = ready && !reduced && selected == null;
  const progress = useDerivedValue(() => {
    const at = sampleAt(sequence, position.value);
    return at == null || at.index < segment ? 0 : at.index > segment ? 1 : at.t;
  });
  useEffect(() => {
    let mounted = true;
    const state = AppState.addEventListener('change', (value) => setForeground(value === 'active'));
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      mounted = false;
      setReduced(value);
      if (value) setPlaying(false);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setReduced(value); }).catch(() => {});
    return () => { mounted = false; state.remove(); motion.remove(); };
  }, []);
  useAnimatedReaction(
    () => playingSample ? sampleAt(sequence, position.value)?.index : undefined,
    (next, prev) => { if (next != null && next !== prev) runOnJS(setSegment)(next); },
  );
  useEffect(() => {
    if (!playingSample || !playing || !foreground || !focused || !active) return;
    scheduleOnUI(() => {
      'worklet';
      position.value = withTiming(total, { duration: Math.max(0, total - position.value) * 1000, easing: Easing.linear },
        (done) => {
          if (done) {
            runOnJS(setPlaying)(false);
            runOnJS(setEnded)(true);
          }
        });
    });
    return () => cancelAnimation(position);
  }, [playingSample, playing, foreground, focused, active, position, total]);
  if (!steps[index]) return null;
  const toggle = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (selected != null || position.value >= total) {
      position.value = 0;
      setEnded(false);
      setSelected(null);
      setSegment(0);
    }
    setPlaying(true);
  };
  const fallback = (
    <MotionStage exerciseId={id} steps={steps} index={index} width={width} side={null}
      phase="pose" active={false} reducedMotion />
  );
  return (
    <View style={{ width }}>
      {ready && !reduced && focused && active && foreground ? (
        <PilotArt id={id} target={null} steps={steps} width={width} phase={playingSample ? part.phase : undefined}
          progress={progress}>{fallback}</PilotArt>
      ) : fallback}
      <View style={s.details}>
        <Text style={sheet.muted}>{t('relief.example')}</Text>
        {ready && !reduced && (
          <Pressable accessibilityRole="button" onPress={toggle} style={({ pressed }) => [sheet.button, pressed && sheet.press]}>
            <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={19} color={colors.bg} strokeWidth={2} />
            <Text style={sheet.buttonText}>{t(playing ? 'player.cta.pause' : selected == null && !ended
              ? 'player.cta.resume' : 'relief.show')}</Text>
          </Pressable>
        )}
        {steps.map((item, i) => (
          <Pressable key={item.cueKey} accessibilityRole="button" accessibilityState={{ selected: index === i }}
            style={[s.row, i === index && s.highlight]} onPress={() => { setPlaying(false); setSelected(i); }}>
            <Text style={s.number}>{i + 1}</Text>
            <Text style={s.cue}>{t(item.cueKey)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  details: { padding: 16, gap: 10 },
  row: { flexDirection: 'row', width: '100%', minHeight: 48, alignItems: 'center', gap: 10, padding: 10, borderRadius: 16 },
  number: { ...fonts.medium(17), color: tones.muted, width: 18, textAlign: 'center' },
  cue: { ...sheet.body, flex: 1 },
  highlight: { backgroundColor: colors.accentSoft },
});
