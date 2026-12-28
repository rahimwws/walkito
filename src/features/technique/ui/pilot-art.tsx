import { Canvas, Group, Picture, Skia, useImage, type SkImage } from '@shopify/react-native-skia';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import type { ExerciseStep } from '@/shared/config';
import { stageArt, type Target } from '@/shared/ui/motion-stage';

import { draw } from '../model/draw';
import { type Id, mayDraw, type Phase, topology } from '../model/motion';
import { matchesPilot } from '../model/registration';

const masters: Record<Id, number | null> = {
  heel_raise_plain: null,
  foot_roll: require('@assets/exercise-motion/technique/roll.webp'),
  fascia_stretch: require('@assets/exercise-art/fascia_stretch-3.webp'),
};

type Props = {
  id: Id;
  steps: readonly ExerciseStep[];
  width: number;
  target: Target;
  phase?: Phase;
  progress: Pick<SharedValue<number>, 'value'>;
  children: ReactNode;
};

export function registeredPilot(id: Id, steps: readonly ExerciseStep[]) {
  return masters[id] != null && matchesPilot(id, steps) && steps.every((_, i) => stageArt(id, i, 'pose', steps, true) != null);
}

export function PilotArt(props: Props) {
  const { id, steps, target, children } = props;
  const registered = useMemo(() => registeredPilot(id, steps), [id, steps]);
  if (!registered || !mayDraw(id, target)) return <>{children}</>;
  return <Images key={id} {...props} />;
}

function Images(props: Props) {
  const { id } = props;
  const master = useImage(masters[id]);
  const loaded = master?.width() === 1080 && master.height() === (id === 'fascia_stretch' ? 810 : 1140);
  return (
    <View style={{ width: props.width, height: props.width * 0.75 }}>
      {loaded && <Mesh {...props} master={master} />}
      {(!loaded || !props.phase) && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#F8F4ED' }]}>{props.children}</View>}
    </View>
  );
}

function Mesh({ id, width, phase, progress, master, target }: Props & { master: SkImage }) {
  const net = useMemo(() => topology(id), [id]);
  const initial = id === 'heel_raise_plain' ? 'up' : id === 'foot_roll' ? 'outbound' : 'enter';
  const picture = useDerivedValue(() => {
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, 1080, 810));
    canvas.drawColor(Skia.Color('#F8F4ED'));
    draw(canvas, {
      id, phase: phase ?? initial, phaseProgress: phase ? progress.value : 0,
      target, sideVerified: false, registered: true, master, stance: null, net,
    });
    const result = recorder.finishRecordingAsPicture();
    recorder.dispose();
    return result;
  });
  return (
    <Canvas style={{ width, height: width * 0.75 }} accessible={false}>
      <Group transform={[{ scale: width / 1080 }]} clip={Skia.XYWHRect(0, 0, 1080, 810)}>
        <Picture picture={picture} />
      </Group>
    </Canvas>
  );
}
