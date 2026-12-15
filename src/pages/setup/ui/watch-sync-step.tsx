import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { syncGuides, type WatchBrand } from '../config/watch-guides';

export type WatchSyncStepProps = {
  brand: WatchBrand;
};

function GuideGlyph({ step }: { step: number }) {
  return (
    <Svg width={60} height={54} viewBox="0 0 60 54" accessible={false}>
      <Rect x={1} y={1} width={58} height={52} rx={14} fill={colors.accentSoft} />
      {step === 0 ? (
        [20, 30, 40].map((cx) => <Circle key={cx} cx={cx} cy={27} r={3.2} fill={colors.accent} />)
      ) : step === 1 ? (
        <>
          <Path d="M16 20h28M16 33h28" stroke={colors.accent} strokeLinecap="round" strokeWidth={2.4} />
          <Circle cx={24} cy={20} r={4} fill={colors.accent} />
          <Circle cx={36} cy={33} r={4} fill={colors.accent} />
        </>
      ) : (
        <>
          <Rect x={11} y={16} width={38} height={23} rx={11.5} fill={colors.good} />
          <Circle cx={37} cy={27.5} r={9} fill={colors.onTone} />
        </>
      )}
    </Svg>
  );
}

export function WatchSyncStep({ brand }: WatchSyncStepProps) {
  const t = useT();
  const guide = syncGuides(t)[brand];
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
      {guide.steps.map((line, i) => (
        <View key={line} style={styles.row} accessible>
          <GuideGlyph step={i} />
          <View style={styles.copy}>
            <Text style={styles.index}>{t('exercises.stepLabel', { n: i + 1, total: guide.steps.length })}</Text>
            <Text style={styles.label}>{line}</Text>
          </View>
        </View>
      ))}
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(guide.url).catch(() => undefined)}
        style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
        <Text style={styles.link}>{t('onboarding.watchSync.open', { app: guide.label })}</Text>
        <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} color={colors.accent} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 24 },
  row: { paddingVertical: 15, gap: 16, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.separator },
  copy: { flex: 1, gap: 3 },
  index: { ...fonts.medium(14), color: colors.text2 },
  label: { ...fonts.medium(17, -0.2), color: colors.text },
  open: { minHeight: 52, flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 5, marginTop: 8 },
  link: { ...fonts.semibold(17, -0.15), color: colors.accent, flexShrink: 1 },
  pressed: { opacity: 0.6, transform: [{ scale: 0.98 }] },
});
