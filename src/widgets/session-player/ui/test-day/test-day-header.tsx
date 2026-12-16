import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { SegmentState } from '../../model/test-day';
import { GUTTER, GlyphButton } from '../player/dawn-parts';

export const TEST_DAY_HEADER_HEIGHT = 60;

export type TestDayHeaderProps = {
  /** One per test: done, the one under way, or still to come. */
  segments: readonly SegmentState[];
  onClose: () => void;
};

/**
 * The test day's top row: a bare close, and where the three tests stand as a
 * quiet timeline: violet for done, a thicker violet for the one under way,
 * muted for what is still to come. A fixed-size icon rather than a word, so the
 * row keeps its height at every text size and nothing under it can slide
 * beneath it.
 */
export function TestDayHeader({ segments, onClose }: TestDayHeaderProps) {
  const t = useT();
  const done = segments.filter((state) => state === 'done').length;
  return (
    <View style={styles.header}>
      <GlyphButton icon={Cancel01Icon} size={44} label={t('testday.close')} onPress={onClose} />
      <View
        style={styles.bar}
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: segments.length, now: done }}>
        {segments.map((state, index) => (
          <View key={index} style={[styles.segment, state === 'done' && styles.done, state === 'active' && styles.active]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: TEST_DAY_HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: GUTTER - 12,
    gap: 16,
  },
  bar: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.separator },
  done: { backgroundColor: colors.accent },
  active: { backgroundColor: colors.accent, height: 8, borderRadius: 4 },
});
