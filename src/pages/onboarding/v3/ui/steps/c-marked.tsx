import { Text, type StyleProp, type TextStyle } from 'react-native';

import { v3Palette } from '@/shared/config';
import { plainOf, splitMarked } from '@/shared/ui/v3/display';

export type CMarkedProps = {
  /** One whole sentence from the catalogue, its lit part in square brackets. */
  text: string;
  style: StyleProp<TextStyle>;
  maxFontSizeMultiplier?: number;
};

/** A sentence in running type with the one marked part in the violet. */
export function CMarked({ text, style, maxFontSizeMultiplier }: CMarkedProps) {
  return (
    <Text accessibilityLabel={plainOf(text)} style={style} maxFontSizeMultiplier={maxFontSizeMultiplier}>
      {splitMarked(text).map((run, i) =>
        run.lit ? (
          <Text key={i} style={{ color: v3Palette.violet }}>
            {run.text}
          </Text>
        ) : (
          run.text
        ),
      )}
    </Text>
  );
}
