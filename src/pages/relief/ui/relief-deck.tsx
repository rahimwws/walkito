import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight02Icon from '@hugeicons/core-free-icons/ArrowRight02Icon';
import PencilEdit02Icon from '@hugeicons/core-free-icons/PencilEdit02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ZONE_LABEL_KEYS } from '@/entities/leg-zone';
import { exerciseById } from '@/entities/program';
import { colors, fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { useZones } from '@/features/selected-zones';
import type { ReliefHow } from '../model/pick';
import type { ReliefSession } from '../model/session';

const art: Record<string, number> = {
  fascia_stretch: require('@assets/relief/fascia_stretch.webp'),
  short_foot_seated: require('@assets/relief/short_foot_seated.webp'),
  big_toe_lift: require('@assets/relief/big_toe_lift.webp'),
  ankle_rocks: require('@assets/relief/ankle_rocks.webp'),
  band_inversion: require('@assets/relief/band_inversion.webp'),
  calf_stretch_bent: require('@assets/relief/calf_stretch_bent.webp'),
  calf_stretch_straight: require('@assets/relief/calf_stretch_straight.webp'),
  foot_roll: require('@assets/relief/foot_roll.webp'),
};

const cards = {
  first_steps: '#FF672C',
  flare: '#17151C',
  at_work: '#7450EC',
  pre_run: '#F0509D',
  pre_gym: '#89D5FC',
  pre_football: '#BDF453',
  pre_tennis: '#FF672C',
  strength: '#89D5FC',
  post_run: '#BDF453',
  aching: '#89D5FC',
};

type Choice = { key: ReliefHow; session: ReliefSession };
type DeckProps = { choices: Choice[]; active: ReliefHow; choose: (how: ReliefHow) => void; start: () => void };
const overlap = 24;

export function ReliefDeck({ choices, active, choose, start }: DeckProps) {
  const t = useT();
  const router = useRouter();
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const zones = useZones();
  const location = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(', ') || t('home.whereItHurts');
  const row = Math.max(58, Math.ceil(50 * Math.min(fontScale, 1.4)));
  const open = Math.max(256, Math.min(344, height - insets.top - insets.bottom - 153 - (choices.length - 1) * row));
  const wide = Math.min(width - 32, 500);
  return (
    <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + 4, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View style={{ width: wide }}>
        <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/relief/where')} style={({ pressed }) => [s.location, pressed && s.pressed]}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} strokeWidth={2.2} color={colors.text} />
          <Text style={s.place} numberOfLines={2}>{location}</Text>
          <HugeiconsIcon icon={PencilEdit02Icon} size={17} color={colors.text2} />
        </Pressable>
        <Text accessibilityRole="header" style={s.title}>{t('relief.how.title')}</Text>
        {choices.map((item, index) => (
          <Option key={item.key} item={item} selected={active === item.key} last={index === choices.length - 1}
            width={wide} open={open} row={row} choose={choose} start={start} />
        ))}
        <Text style={s.safety}>{t('relief.card.stop')}</Text>
      </View>
    </ScrollView>
  );
}

type OptionProps = Pick<DeckProps, 'choose' | 'start'> & {
  item: Choice; selected: boolean; last: boolean; width: number; open: number; row: number;
};

function Option({ item, selected, last, width, open, row, choose, start }: OptionProps) {
  const t = useT();
  const { key, session } = item;
  const fill = cards[key];
  const color = key === 'flare' || key === 'at_work' ? '#FFFFFF' : '#17151C';
  const label = t(key === 'first_steps' || key === 'flare' || key === 'at_work' ? `relief.short.${key}` : `relief.how.${key}`);
  const duration = t('session.minutes', { count: Math.round(session.seconds / 60) });
  const move = session.steps[0];
  const picture = art[move.exerciseId] ?? stepsFor(move.exerciseId)?.[0]?.image;
  const size = Math.min(width * 0.48, open - 112);
  const expanded = useDerivedValue(() => withTiming(selected ? 1 : 0, {
    duration: 340, easing: Easing.bezier(0.22, 1, 0.36, 1), reduceMotion: ReduceMotion.System,
  }));
  const frame = useAnimatedStyle(() => ({
    height: row + (open - row) * expanded.value + (last ? 0 : overlap),
  }));
  const collapsed = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - 3 * expanded.value) }));
  const detail = useAnimatedStyle(() => ({
    opacity: Math.max(0, (expanded.value - 0.5) * 2),
    transform: [{ translateY: (1 - expanded.value) * 12 }],
  }));
  const sticker = useAnimatedStyle(() => {
    const p = expanded.value;
    return {
      transform: [
        { translateX: 36 - size / 2 + (width - size / 2 - 53) * p },
        { translateY: (row - size) / 2 + ((open - 60 - row) / 2) * p },
        { scale: 42 / size + (1 - 42 / size) * p },
      ],
    };
  });
  return (
    <Animated.View style={[s.card, { backgroundColor: fill, marginBottom: last ? 0 : -overlap }, frame]}>
      <Animated.View pointerEvents={selected ? 'none' : 'auto'} style={collapsed}
        accessibilityElementsHidden={selected} importantForAccessibility={selected ? 'no-hide-descendants' : 'auto'}>
        <Pressable style={({ pressed }) => [s.closed, { height: row }, pressed && s.pressed]} accessibilityRole="button"
          accessibilityLabel={label} accessibilityState={{ expanded: false }} onPress={() => {
            void Haptics.selectionAsync();
            choose(key);
          }}>
          <Text numberOfLines={2} maxFontSizeMultiplier={1.25} adjustsFontSizeToFit style={[s.small, { color }]}>{label}</Text>
          <Text maxFontSizeMultiplier={1.2} style={[s.time, { color }]}>{duration}</Text>
        </Pressable>
      </Animated.View>
      <Animated.View pointerEvents={selected ? 'box-none' : 'none'} style={[s.detail, { height: open }, detail]}
        accessibilityElementsHidden={!selected} importantForAccessibility={selected ? 'auto' : 'no-hide-descendants'}>
        <Svg width={size * 1.22} height={size * 1.22} viewBox="0 0 200 200" style={[s.sun, { top: (open - 60 - size * 1.22) / 2 }]}>
          <Path d="M100 0 Q107 0 122 19 Q148 9 153 15 Q159 20 160 40 Q184 41 187 48 Q191 55 182 77 Q200 92 200 100 Q200 108 182 123 Q191 145 187 152 Q184 159 160 160 Q159 180 153 185 Q148 191 122 181 Q107 200 100 200 Q93 200 78 181 Q52 191 47 185 Q41 180 40 160 Q16 159 13 152 Q9 145 18 123 Q0 108 0 100 Q0 92 18 77 Q9 55 13 48 Q16 41 40 40 Q41 20 47 15 Q52 9 78 19 Q93 0 100 0" fill="white" opacity={0.15} />
        </Svg>
        <View style={[s.copy, { maxHeight: open - 173 }]}>
          <Text accessibilityRole="header" style={[s.heading, { color }]} numberOfLines={3} adjustsFontSizeToFit maxFontSizeMultiplier={1.25}>{label}</Text>
          <Text style={[s.exercise, { color }]} numberOfLines={2} adjustsFontSizeToFit maxFontSizeMultiplier={1.25}>{t(exerciseById(move.exerciseId).titleKey)}</Text>
        </View>
        <Text style={[s.number, { color }]} maxFontSizeMultiplier={1} numberOfLines={1} adjustsFontSizeToFit>{duration}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t('quick.start')} onPress={start} style={({ pressed }) => [s.start, pressed && s.pressed]}>
          <Text style={s.cta}>{t('quick.start')}</Text>
          <View style={s.arrow}><HugeiconsIcon icon={ArrowRight02Icon} color="#17151C" size={23} strokeWidth={2.4} /></View>
        </Pressable>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[s.art, { width: size, height: size }, sticker]}>
        <Image accessible={false} source={picture} style={s.image} resizeMode="contain" fadeDuration={0} />
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  location: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', minHeight: 44, maxWidth: '100%' },
  place: { ...fonts.medium(17), color: colors.text2, flexShrink: 1 },
  title: { ...fonts.bold(32, -0.9), marginBottom: 16, color: colors.text },
  card: { overflow: 'hidden', borderRadius: 26, borderCurve: 'continuous' },
  closed: { flexDirection: 'row', alignItems: 'center', paddingLeft: 68, paddingRight: 20, gap: 12 },
  small: { ...fonts.semibold(17, -0.25), flex: 1 },
  time: { ...fonts.bold(18, -0.4), fontVariant: ['tabular-nums'] },
  detail: { position: 'absolute', top: 0, left: 0, right: 0, padding: 20, justifyContent: 'space-between' },
  sun: { position: 'absolute', right: -2 },
  copy: { width: '54%', gap: 5 },
  heading: { ...fonts.bold(23, -0.5), flexShrink: 1 },
  exercise: { ...fonts.medium(17), flexShrink: 1 },
  number: { ...fonts.bold(58, -2.5), width: '53%', position: 'absolute', left: 20, bottom: 80 },
  start: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 48, borderRadius: 25, backgroundColor: '#FFFFFF' },
  cta: { ...fonts.bold(19), color: '#17151C' },
  arrow: { position: 'absolute', right: 16 },
  art: { position: 'absolute', left: 0, top: 0 },
  image: { width: '100%', height: '100%' },
  pressed: { opacity: 0.72 },
  safety: { ...fonts.regular(17), color: colors.text2, textAlign: 'center', marginTop: 14 },
});
