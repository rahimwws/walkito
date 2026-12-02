import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { v3MaxScale, v3Palette, v3Type } from '@/shared/config';

import { plainOf, splitMarked, stepsDown } from './marked';

const MAX_LINES = 3;

export type V3DisplayProps = {
  /** One whole sentence from the catalogue, its lit part in square brackets:
   * "That is [25 minutes] a week". */
  text: string;
  align?: 'left' | 'center';
  style?: StyleProp<ViewStyle>;
};

/**
 * A giving screen's headline: short lines, heavy, with one part of the
 * sentence in the violet (her own number, wherever there is one).
 *
 * Three lines at the full size. A sentence that would take a fourth there (a
 * longer language, a narrow phone, a larger text size) is set a size down
 * instead, where it takes the lines it needs: it is never cut. The full size
 * is measured on a copy nobody sees, so the headline is drawn once, at the
 * size it keeps.
 */
export function V3Display({ text, align = 'left', style }: V3DisplayProps) {
  const [small, setSmall] = useState<boolean | null>(null);
  const runs = splitMarked(text);
  const words = runs.map((run, i) =>
    run.lit ? (
      <Text key={i} style={styles.lit}>
        {run.text}
      </Text>
    ) : (
      run.text
    ),
  );
  const aligned = { textAlign: align };

  return (
    <View style={style}>
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.full, styles.measure, aligned]}
        maxFontSizeMultiplier={v3MaxScale.display}
        onTextLayout={(event) => setSmall(stepsDown(event.nativeEvent.lines.length, MAX_LINES))}>
        {words}
      </Text>
      <Text
        accessibilityRole="header"
        accessibilityLabel={plainOf(text)}
        style={[small === true ? styles.small : styles.full, aligned, small == null && styles.unmeasured]}
        maxFontSizeMultiplier={v3MaxScale.display}>
        {words}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { ...v3Type.display, color: v3Palette.ink },
  small: { ...v3Type.displaySmall, color: v3Palette.ink },
  lit: { color: v3Palette.violet },
  measure: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 },
  unmeasured: { opacity: 0 },
});
