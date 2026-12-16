import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, parts } from '@/shared/config';

export const scaleLabels = Array.from({ length: 11 }, (_, i) => String(i));

export function Arc({
  labels,
  selected,
  onChange,
  label,
  valueLabel,
}: {
  labels: string[];
  selected: number | null;
  onChange?: (value: number) => void;
  label?: string;
  valueLabel?: string;
}) {
  const [width, setWidth] = useState(0);
  const last = useRef<number | null>(null);
  const end = labels.length - 1;
  const numbers = labels === scaleLabels;
  const lo = numbers ? 0.09 : 0.15;
  const span = 1 - lo * 2;
  const value = selected ?? end / 2;
  const y = (n: number) => 54 + 48 * ((2 * n) / end - 1) ** 2;
  const x = (n: number) => width * (lo + (n / end) * span);
  const set = (n: number) => {
    const i = Math.min(end, Math.max(0, n));
    if (i === last.current) return;
    last.current = i;
    void Haptics.selectionAsync();
    onChange?.(i);
  };
  const pick = (at: number) => set(Math.round(((at / width - lo) * end) / span));
  return (
    <View
      style={[s.box, !onChange && s.static]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible={!!onChange}
      accessibilityRole={onChange ? 'adjustable' : undefined}
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: end, now: value, text: valueLabel ?? labels[value] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        last.current = null;
        set(value + (nativeEvent.actionName === 'increment' ? 1 : nativeEvent.actionName === 'decrement' ? -1 : 0));
      }}
      onStartShouldSetResponder={() => !!onChange && width > 0}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        last.current = null;
        pick(e.nativeEvent.locationX);
      }}
      onResponderMove={(e) => pick(e.nativeEvent.locationX)}>
      {width > 0 && (
        <View
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          <Svg style={StyleSheet.absoluteFill} width={width} height={112}>
            <Path
              d={`M${x(0)} 102 Q${width / 2} 6 ${x(end)} 102`}
              strokeWidth={4}
              strokeLinecap="round"
              stroke={colors.separator}
              fill="none"
            />
          </Svg>
          {labels.map((word, i) => {
            const angle = Math.atan((192 * ((2 * i) / end - 1)) / (width * span));
            const w = numbers ? width / 10 : width * 0.32;
            const color =
              selected == null ? colors.text2 : i > value ? colors.separator : i <= end / 4 ? parts.arch.fill : parts.heel.fill;
            return (
              <Text
                key={i}
                style={[
                  s.word,
                  numbers && s.number,
                  {
                    color,
                    width: w,
                    left: x(i) - w / 2 + Math.sin(angle) * 20,
                    top: y(i) - 48,
                    transform: [{ rotate: `${angle}rad` }],
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.1}>
                {word}
              </Text>
            );
          })}
          {selected != null && (
            <View style={[s.pointer, { left: x(value) - 16, top: y(value) - 3 }]}>
              <Svg width={16} height={14} viewBox="0 0 16 14">
                <Path fill={colors.accent} d="M6 2Q8 -1 10 2L15 11Q16 14 13 14H3Q0 14 1 11Z" />
              </Svg>
              {onChange && (
                <View style={s.thumb}>
                  <Svg width={18} height={12}>
                    <Path fill={colors.onAccent} d="M1 6L7 1V11Z M17 6L11 1V11Z" />
                  </Svg>
                </View>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { height: 150, width: '100%', maxWidth: 440, alignSelf: 'center' },
  static: { height: 110 },
  word: { position: 'absolute', ...fonts.bold(22), lineHeight: 36, textAlign: 'center' },
  number: { ...fonts.bold(27, -0.6) },
  pointer: { position: 'absolute', width: 32, alignItems: 'center', gap: 4 },
  thumb: {
    width: 32,
    height: 32,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
});
