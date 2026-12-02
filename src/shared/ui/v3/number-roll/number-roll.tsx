import { useEffect, useRef, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { v3Motion } from '@/shared/config';

import { rollValue } from './roll';

/**
 * A whole number that counts up to `value`, once, and again from where it
 * stands whenever `value` changes. For a sentence with the number in it,
 * ask the catalogue for the sentence with what this returns:
 * `t('v3.week.total', { count: useV3NumberRoll(total) })`.
 *
 * Under Reduce Motion the number is simply there.
 */
export function useV3NumberRoll(value: number, duration: number = v3Motion.timing.numberRoll): number {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  const at = useRef(shown);

  useEffect(() => {
    if (reduceMotion || duration <= 0) {
      at.current = value;
      setShown(value);
      return undefined;
    }
    const from = at.current;
    if (from === value) return undefined;
    const started = Date.now();
    let frame = requestAnimationFrame(function step() {
      const next = rollValue(from, value, (Date.now() - started) / duration);
      if (next !== at.current) {
        at.current = next;
        setShown(next);
      }
      if (next !== value) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduceMotion]);

  return shown;
}

export type V3NumberRollProps = {
  value: number;
  /** The number as it is written: `(n) => t('v3.building.percent', { percent: n })`. Bare digits by default. */
  format?: (value: number) => string;
  duration?: number;
  style?: StyleProp<TextStyle>;
  maxFontSizeMultiplier?: number;
};

/** A number counting up, as a line of text. Read out as its final value. */
export function V3NumberRoll({ value, format = String, duration, style, maxFontSizeMultiplier }: V3NumberRollProps) {
  const shown = useV3NumberRoll(value, duration);
  return (
    <Text
      accessibilityLabel={format(value)}
      style={[{ fontVariant: ['tabular-nums'] }, style]}
      maxFontSizeMultiplier={maxFontSizeMultiplier}>
      {format(shown)}
    </Text>
  );
}
