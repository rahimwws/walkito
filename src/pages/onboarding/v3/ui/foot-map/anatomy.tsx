import { Fragment, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ZONE_LABEL_KEYS, type LegZone } from '@/entities/leg-zone';
import { mint, registrations, SoftArt } from '@/features/onboarding-offer';
import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

const { map, rig } = registrations;
const anchors = [
  ['calf', 0, 115, 85], ['achilles', 0, 316, 86], ['heel', 0, 380, 84],
  ['tibia', 370, 186, 135], ['ankle', 370, 266, 133], ['dorsum', 370, 325, 119], ['toes', 370, 401, 76],
  ['arch', 124, 467, 94], ['ball', 245, 467, 146],
] as const;
type Zone = keyof typeof map.landmarks;
const fit = Math.min(235 / map.canvas[0], 411 / map.canvas[1]);
const left = (370 - map.canvas[0] * fit) / 2;
const top = 10 + (411 - map.canvas[1] * fit) / 2;
const spots = anchors.map(([zone, tx, ty, width]) => {
  const [x, y] = map.landmarks[zone];
  return { zone, tx, ty, width, x: left + x * fit, y: top + y * fit };
});

export function pinFor(zone: LegZone) {
  if (zone === 'inner_ankle') return 'ankle';
  if (zone === 'soleus') return 'calf';
  if (zone === 'tib_ant') return 'tibia';
  return zone;
}

function Halo() {
  const reduce = useReducedMotion();
  const progress = useSharedValue(0);
  useEffect(() => {
    if (!reduce) progress.set(withTiming(1, { duration: 460, easing: Easing.out(Easing.cubic) }));
    return () => cancelAnimation(progress);
  }, [progress, reduce]);
  const pulse = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - progress.get()), transform: [{ scale: 1 + 0.45 * progress.get() }],
  }));
  return reduce ? null : <Animated.View style={[s.halo, pulse]} />;
}

export function AreaPicker({ selected, onPick }: { selected: readonly LegZone[]; onPick: (zone: LegZone) => void }) {
  const t = useT();
  const [width, setWidth] = useState(370);
  const [lengths, measure] = useState<Partial<Record<Zone, number>>>({});
  const [latest, setLatest] = useState<Zone>();
  const scale = width / 370;
  const marked = selected.map(pinFor);
  function pick(zone: Zone) {
    setLatest(zone);
    onPick(zone);
  }
  return (
    <View style={s.frame} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View pointerEvents="none" style={{ position: 'absolute', left: left * scale, top: top * scale }}>
        <SoftArt name="map" width={map.canvas[0] * fit * scale} height={map.canvas[1] * fit * scale} />
      </View>
      <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 370 500">
        {spots.map(({ zone, x, y, tx, ty, width }) => {
          const active = marked.includes(zone);
          const side = tx === 0 || tx === 370;
          const extent = (lengths[zone] ?? width * scale) / scale;
          const end = tx + (tx < x ? 1 : -1) * ((side ? extent : extent / 2) + 5);
          const elbow = x + (end - x) * (side ? 0.24 : 0.35);
          const line = zone === 'ball' || end < x && tx === 370 || end > x && tx === 0
            ? `M${x} ${y} L${tx === 0 || tx === 370 ? x : tx} ${ty - 22}`
            : `M${x} ${y} L${elbow} ${ty} H${end}`;
          return <Path key={zone} d={line} stroke={active ? mint : '#B3ABBD'} strokeWidth={1} fill="none" />;
        })}
      </Svg>
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={({ nativeEvent }) => {
        const distance = (spot: typeof spots[number]) =>
          Math.hypot(spot.x * scale - nativeEvent.locationX, spot.y * scale - nativeEvent.locationY);
        const near = spots.reduce((a, b) => distance(a) < distance(b) ? a : b);
        if (distance(near) <= 26) pick(near.zone);
      }} />
      {spots.map(({ zone, x, y, tx, ty, width }) => {
        const active = marked.includes(zone);
        const start = tx === 0 ? 0 : tx === 370 ? tx - width : tx - width / 2;
        return (
          <Fragment key={zone}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: active }} onPress={() => pick(zone)}
              style={[s.tag, { width: width * scale, left: start * scale, top: ty * scale - 22,
                alignItems: tx === 0 ? 'flex-start' : tx === 370 ? 'flex-end' : 'center' }]}>
              <Text maxFontSizeMultiplier={1.15} adjustsFontSizeToFit numberOfLines={2}
                onLayout={({ nativeEvent: { layout } }) => measure((old) => old[zone] === layout.width ? old : { ...old, [zone]: layout.width })}
                style={[s.tagText, active && s.marked]}>{t(ZONE_LABEL_KEYS[zone])}</Text>
            </Pressable>
            <View pointerEvents="none" style={[s.pin, { left: x * scale - 22, top: y * scale - 22 }]}>
              {active && latest === zone && <Halo />}
              <View style={[s.dot, active && s.selected]} />
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

export function FootArt({ zones, height, mirror, small }: {
  zones: readonly LegZone[]; height: number; mirror?: boolean; small?: boolean;
}) {
  const short = !zones.length || (zones.length === 1 && zones[0] === 'heel');
  const [w, h] = (short ? rig : map).canvas;
  const scale = height / h;
  const width = w * scale;
  return (
    <View pointerEvents="none" style={[s.figure, { width, height }, mirror && s.mirror]}>
      <SoftArt name={short ? 'rig' : 'map'} width={width} height={height} />
      {spots.filter(({ zone }) => zones.some((id) => pinFor(id) === zone)).map(({ zone }) => {
        const [x, y] = short ? rig.landmarks.heel : map.landmarks[zone];
        return (
          <View key={zone} style={[s.pin, { left: x * scale - 22, top: y * scale - 22 }]}>
            <View style={[s.beacon, small && s.small]} />
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 370 / 500, maxWidth: 410, alignSelf: 'center' },
  tag: { position: 'absolute', height: 44, justifyContent: 'center' },
  tagText: { ...fonts.regular(17, -0.38), color: '#F5F5F7', textAlign: 'center' },
  marked: { ...fonts.medium(17, -0.38), color: mint },
  pin: { position: 'absolute', width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: '#FFF', backgroundColor: '#211D30' },
  selected: { width: 17, height: 17, borderRadius: 9, backgroundColor: mint, borderColor: '#211D30' },
  halo: { position: 'absolute', width: 29, height: 29, borderRadius: 15, backgroundColor: mint },
  figure: { alignSelf: 'center' },
  mirror: { transform: [{ scaleX: -1 }] },
  beacon: { width: 17, height: 17, backgroundColor: '#5940C7', borderRadius: 9, borderColor: '#FFF', borderWidth: 3,
    boxShadow: '0px 0px 0px 10px #AB8DF957, 0px 0px 16px 8px #9273EEA1' },
  small: { width: 11, height: 11, borderWidth: 2, boxShadow: '0px 0px 0px 6px #AB8DF95E, 0px 0px 12px 4px #9273EEB0' },
});
