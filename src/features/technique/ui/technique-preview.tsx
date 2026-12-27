import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  cancelAnimation, Easing, runOnJS, useAnimatedReaction, useDerivedValue, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { HEEL_RAISE_TEMPO } from '@/entities/program';
import { colors, fonts, stepsFor } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { Button } from '@/shared/ui/button';
import { ExerciseGuide, guideFor, useGuideMotion, type Guide } from '@/shared/ui/exercise-guide';
import { MotionStage } from '@/shared/ui/motion-stage';
import { sheet, tones } from '@/shared/ui/workout';

import { exampleFor, isPilot, sampleAt } from '../model/example';
import type { Id } from '../model/motion';
import { PilotArt, registeredPilot } from './pilot-art';

type PreviewProps = { id: string; width: number; active?: boolean; side?: ExerciseSide; canStart?: boolean };

export function TechniquePreview(props: PreviewProps) {
  const guide = guideFor(props.id);
  if (guide) return <GuidePreview {...props} guide={guide} />;
  return isPilot(props.id) ? <PilotPreview {...props} id={props.id} /> : null;
}

function GuidePreview({ id, width, active, side, guide, canStart }: PreviewProps & { guide: Guide }) {
  const t = useT();
  const reduced = useGuideMotion();
  const [playing, setPlaying] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  return (
    <ExampleCard id={id} width={width} index={selected ?? index} playing={playing} canStart={canStart}
      label={reduced ? null : t(playing ? 'player.cta.pause' : 'player.cta.resume')}
      toggle={() => { setSelected(null); setPlaying(!playing); }}
      select={i => { setPlaying(false); setSelected(i); }}>
      <ExerciseGuide id={id} guide={guide} width={width} active={active} side={side}
        playing={playing} onStep={setIndex} selected={selected} />
    </ExampleCard>
  );
}

function PilotPreview({ id, width, active = true, canStart }: PreviewProps & { id: Id }) {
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
    <ExampleCard id={id} width={width} index={index} playing={playing} canStart={canStart}
      label={!ready || reduced ? null : t(playing ? 'player.cta.pause' : selected == null && !ended
        ? 'player.cta.resume' : 'relief.show')}
      toggle={toggle} select={i => { setPlaying(false); setSelected(i); }}>
      {ready && !reduced && focused && active && foreground ? (
        <PilotArt id={id} target={null} steps={steps} width={width} phase={playingSample ? part.phase : undefined}
          progress={progress}>{fallback}</PilotArt>
      ) : fallback}
    </ExampleCard>
  );
}

function ExampleCard({ id, width, index, playing, toggle, select, label, children, canStart }: PreviewProps & {
  index: number; playing: boolean; toggle: () => void; select: (i: number) => void; label: string | null; children: ReactNode;
}) {
  const t = useT();
  const steps = stepsFor(id) ?? [];
  return (
    <View style={{ width }}>
      {children}
      <View style={s.details}>
        {!canStart && <Text style={sheet.muted}>{t('relief.example')}</Text>}
        {label != null && (canStart ? (
          <Button variant="secondary" label={label} onPress={toggle} icon={playing ? PauseIcon : PlayIcon} iconPosition="leading" />
        ) : (
          <Pressable accessibilityRole="button" onPress={toggle} style={({ pressed }) => [sheet.button, pressed && sheet.press]}>
            <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={19} color={colors.bg} strokeWidth={2} />
            <Text style={sheet.buttonText}>{label}</Text>
          </Pressable>
        ))}
        {steps.map((item, i) => (
          <Pressable key={item.cueKey} accessibilityRole="button" accessibilityState={{ selected: index === i }}
            style={[s.row, i === index && s.highlight]} onPress={() => select(i)}>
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
