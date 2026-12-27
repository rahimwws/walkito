import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import MaskedViewBase from '@react-native-masked-view/masked-view';
import type { ComponentType, ReactElement } from 'react';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType, type ViewProps } from 'react-native';

import { colors, derive, exerciseCovers, fonts } from '@/shared/config';
import { useColorScheme } from '@/shared/lib/theme';
import { guideArtwork } from '@/shared/ui/exercise-guide';

const MaskedView = MaskedViewBase as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

export const tones = {
  ink: derive(colors.text, (_, scheme) => scheme === 'dark' ? '#FBFAF9' : '#19191B'),
  muted: derive(colors.text2, (_, scheme) => scheme === 'dark' ? '#C2C1C9' : '#575862'),
  mist: derive(colors.bg, (_, scheme) => scheme === 'dark' ? '#202127' : '#F2F2F6'),
  glass: derive(colors.surface, (_, scheme) => scheme === 'dark' ? '#36363ECF' : '#FFFFFFB5'),
};

export function Wash() {
  const dark = useColorScheme() === 'dark';
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, dark ? s.night : s.day]} />;
}

export function Cover({ source, shade = false }: { source: ImageSourcePropType; shade?: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={source} style={s.image} resizeMode="cover" accessible={false} fadeDuration={0} />
      <View style={[StyleSheet.absoluteFill, shade ? s.shade : s.fade]} />
    </View>
  );
}

export function MovementCover({ id, full = false }: { id: string; full?: boolean }) {
  const source = exerciseCovers[id];
  const guide = guideArtwork(id);
  const paper = guide && source === guide.poster ? guide.timing.background : null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.movement, paper && { backgroundColor: paper }]}>
      {!paper && <Image source={source} blurRadius={34} style={[StyleSheet.absoluteFill, s.image]} accessible={false} />}
      <MaskedView style={[s.frame, !full && s.raised]} maskElement={<View style={s.mask} />}>
        <Image source={source} style={s.image} resizeMode="contain" accessible={false} />
      </MaskedView>
      <View style={[StyleSheet.absoluteFill, full ? s.darkEdge : s.lightEdge]} />
    </View>
  );
}

export function CircleButton({ icon, label, onPress, clear, white }: {
  icon: IconSvgElement; label: string; onPress: () => void; clear?: boolean; white?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [s.circle, !clear && s.glass, pressed && s.pressed]}>
      <HugeiconsIcon icon={icon} size={23} color={white ? '#FFF' : tones.ink} strokeWidth={white ? 2.3 : 1.8} />
    </Pressable>
  );
}

export const sheet = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, minHeight: 76 },
  title: { ...fonts.display(22, -0.8), flex: 1, color: tones.ink, textAlign: 'center' },
  heading: { ...fonts.display(32, -1.25), color: tones.ink },
  section: { ...fonts.display(22, -0.8), color: tones.ink },
  spacer: { width: 44 },
  press: { opacity: 0.7 },
  tabs: { paddingHorizontal: 16, gap: 26, flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  tab: { paddingVertical: 11, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  selected: { borderBottomColor: tones.ink },
  body: { ...fonts.regular(17, -0.42), color: tones.ink },
  muted: { ...fonts.regular(17, -0.4), color: tones.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 24 },
  item: { width: '48.2%', gap: 5 },
  photo: { width: '100%', height: undefined, aspectRatio: 1, overflow: 'hidden', borderRadius: 13, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  button: { height: 52, borderRadius: 28, backgroundColor: tones.ink, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 9 },
  buttonText: { ...fonts.medium(18, -0.3), color: colors.bg },
});

const s = StyleSheet.create({
  movement: { justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#C9C0B6' },
  frame: { width: '100%', maxHeight: '100%', aspectRatio: 4 / 3 },
  raised: { marginBottom: '13%' },
  mask: { flex: 1, experimental_backgroundImage: 'linear-gradient(180deg, transparent, #000 9%, #000 91%, transparent)' },
  lightEdge: { experimental_backgroundImage: 'linear-gradient(180deg, #EEECE900 59%, #EEECE9DF 85%, #EEECE9 100%)' },
  darkEdge: { experimental_backgroundImage: 'linear-gradient(180deg, #161315C9, #16131593 24%, #16131500 39%, #16131500 61%, #161315AE 83%, #161315C9)' },
  circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  glass: { backgroundColor: tones.glass },
  pressed: { opacity: 0.52 },
  day: { experimental_backgroundImage: 'linear-gradient(171deg, #E1E5F4 0%, #E7E6EC 50%, #F3E9E0 100%)' },
  night: { experimental_backgroundImage: 'linear-gradient(171deg, #232533, #1E1E24, #282221)' },
  fade: { experimental_backgroundImage: 'linear-gradient(to bottom, #EEECE900 46%, #EEECE952 66%, #EEECE9F5 100%)' },
  shade: { experimental_backgroundImage: 'linear-gradient(to bottom, #100E10A8 0%, #100E101A 42%, #100E1020 58%, #100E109C 100%)' },
  image: { width: '100%', height: '100%' },
});
