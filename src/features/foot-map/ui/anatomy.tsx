import { Fragment, useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ZONE_LABEL_KEYS, type LegZone } from '@/entities/leg-zone';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { Contours } from './contours';

const leg = require('@assets/leg-map/leg.webp');
const mint = '#8DF2DD';
const spots = [
  ['heel', 120, 407, 41, 410, 80],
  ['arch', 165, 416, 117, 460, 82],
  ['ball', 216, 427, 230, 461, 138],
  ['toes', 261, 432, 326, 415, 90],
  ['dorsum', 201, 399, 315, 345, 114],
  ['ankle', 144, 361, 241, 287, 112],
  ['achilles', 116, 325, 45, 304, 90],
  ['calf', 104, 135, 41, 105, 80],
  ['tibia', 168, 190, 253, 167, 114],
] as const;

export function pinFor(zone: LegZone) {
  if (zone === 'inner_ankle') return 'ankle';
  if (zone === 'soleus') return 'calf';
  if (zone === 'tib_ant') return 'tibia';
  return zone;
}

function Light({ small }: { small?: boolean }) {
  const reduce = useReducedMotion();
  const progress = useSharedValue(0);
  useEffect(() => {
    if (!reduce) progress.value = withTiming(1, { duration: 960, easing: Easing.out(Easing.cubic) });
  }, [progress, reduce]);
  const swell = useAnimatedStyle(() => ({ opacity: 1 - progress.value, transform: [{ scale: 1 + progress.value * 1.8 }] }));
  return (
    <View style={[s.glow, small && s.tiny]}>
      {!reduce && <Animated.View style={[s.swell, swell]} />}
      <View style={[s.core, small && s.tinyCore]} />
    </View>
  );
}

export function AreaPicker({ selected, onPick }: { selected: readonly LegZone[]; onPick: (zone: LegZone) => void }) {
  const t = useT();
  const [width, setWidth] = useState(374);
  const scale = width / 374;
  const marked = selected.map(pinFor);
  return (
    <View style={s.frame} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Image accessible={false} source={leg} style={{ width: 214 * scale, height: 450 * scale, marginLeft: 77 * scale }} />
      <View pointerEvents="none" style={s.fade} />
      <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 374 479">
        {spots.map(([zone, x, y, tx, ty]) => {
          const length = Math.min(t(ZONE_LABEL_KEYS[zone]).length * 3.9, Math.abs(tx - x) - 25);
          const offset = (x > tx ? 1 : -1) * (length + 8);
          const end = ty > 440 ? `${tx} ${ty - 16}` : `${tx + offset * 1.2} ${ty} ${tx + offset} ${ty}`;
          const active = marked.includes(zone);
          return <Path key={zone} d={`M${x} ${y} L${end}`} stroke={active ? mint : '#949C9C'} strokeWidth={active ? 1.8 : 1} fill="none" />;
        })}
      </Svg>
      {spots.map(([zone, x, y, tx, ty, w]) => {
        const active = marked.includes(zone);
        return (
          <Fragment key={zone}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: active }} onPress={() => onPick(zone)}
              style={[s.tag, { width: w * scale, left: (tx - w / 2) * scale, top: ty * scale - 22 }]}>
              <Text maxFontSizeMultiplier={1.15} adjustsFontSizeToFit numberOfLines={2} style={[s.tagText, active && s.marked]}>{t(ZONE_LABEL_KEYS[zone])}</Text>
            </Pressable>
            <View pointerEvents="none" style={[s.pin, { left: x * scale - 22, top: y * scale - 22 }]}>
              {active ? <Light /> : <View style={s.dot} />}
            </View>
          </Fragment>
        );
      })}
      <Pressable accessible={false} style={[s.targets, { left: 76 * scale, top: 78 * scale, width: 205 * scale, height: 360 * scale }]}
        onPress={({ nativeEvent }) => {
          const x = nativeEvent.locationX / scale + 76;
          const y = nativeEvent.locationY / scale + 78;
          const distance = (spot: typeof spots[number]) => Math.hypot(spot[1] - x, spot[2] - y);
          const near = spots.reduce((a, b) => distance(a) < distance(b) ? a : b);
          if (distance(near) <= 28) onPick(near[0]);
        }} />
    </View>
  );
}

export function FootArt({ zones, height, small = false }: { zones: readonly LegZone[]; height: number; small?: boolean }) {
  const scale = height * 1.08 / 450;
  const selected = zones.map(pinFor);
  return (
    <View pointerEvents="none" style={[s.bio, { height }, !small && s.large]}>
      <Contours map small={small} />
      <View style={{ width: 214 * scale, height: 450 * scale, top: -height * 0.14 }}>
        <Image source={leg} accessible={false} style={s.image} />
        {spots.filter(([zone]) => selected.includes(zone)).map(([zone, x, y]) => (
          <View key={zone} style={[s.pin, { left: (x - 77) * scale - 22, top: y * scale - 22 }]}>
            <Light small={small} />
          </View>
        ))}
      </View>
      {!small && <View style={[s.fade, s.edges]} />}
    </View>
  );
}

const s = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 374 / 479, maxWidth: 410, alignSelf: 'center' },
  tag: { position: 'absolute', height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  tagText: { ...fonts.medium(15, -0.3), color: '#FFF', textAlign: 'center', paddingHorizontal: 5, paddingVertical: 5, borderRadius: 16, overflow: 'hidden' },
  marked: { ...fonts.semibold(15, -0.3), color: mint, backgroundColor: '#8DF2DD16' },
  targets: { position: 'absolute' },
  pin: { position: 'absolute', width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#FFF', backgroundColor: '#353B3A', boxShadow: '0px 1px 4px #0006' },
  glow: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: '#FFF', backgroundColor: '#91FFED', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0px 0px 0px 7px #45ffdf64, 0px 0px 0px 15px #45ffdf3a, 0px 0px 34px 17px #31ffdc91' },
  swell: { position: 'absolute', width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#82FFEF' },
  core: { width: 8, height: 8, backgroundColor: '#0A655C', borderRadius: 4 },
  tiny: { width: 10, height: 10, boxShadow: '0px 0px 0px 6px #69ffe846, 0px 0px 16px 6px #3bffce8c' },
  tinyCore: { width: 5, height: 5 },
  fade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #1B1C1E, transparent 14%)' },
  edges: { experimental_backgroundImage: 'linear-gradient(180deg, #1B1C1E, transparent 26%, transparent 85%, #1B1C1E)' },
  bio: { alignItems: 'center', overflow: 'hidden' },
  large: { marginHorizontal: -24, backgroundColor: '#1B1C1E', experimental_backgroundImage: 'radial-gradient(ellipse at 50% 65%, #354743, transparent 67%)' },
  image: { width: '100%', height: '100%' },
});
