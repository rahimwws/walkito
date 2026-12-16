import { memo, useId } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useColorScheme } from '@/shared/lib/theme';

const light = {
  sky: ['#C6C4FF', '#FFDED2', '#FFE4AD'],
  sun: '#FFF4B0',
  mist: '#FFF4E3',
  far: '#EEA88D',
  ridge: '#B882AA',
  hill: '#8066AD',
  meadow: '#66529A',
  slope: '#403472',
  shade: '#302657',
  trail: '#FFA97B',
  near: '#FFD7A6',
};

const dusk = {
  ...light,
  sky: ['#C0C7FE', '#FFCDCE', '#FFBB83'],
  sun: '#FFEAA1',
  mist: '#FFEBD4',
  far: '#DC8496',
  ridge: '#A4659A',
  hill: '#73559F',
  meadow: '#5D438E',
};

const moon = {
  sky: ['#282053', '#584B91', '#BD86B1'],
  sun: '#FFF5C5',
  mist: '#BCA1DE',
  far: '#9169A6',
  ridge: '#675098',
  hill: '#4B407C',
  meadow: '#393269',
  slope: '#2D2658',
  shade: '#201B42',
  trail: '#CD949C',
  near: '#FFDCB0',
};

function Cypress({ x, y, height, color }: { x: number; y: number; height: number; color: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${height / 75})`} fill={color}>
      <Path d="M-1 0L-1.3-17C-12-18-7-41-6-51Q-3-74 0-75C4-74 8-45 8-31Q8-17 1.4-17L1 0Z" />
    </G>
  );
}

function Walker() {
  return (
    <G transform="translate(242 223) rotate(4)">
      <Path fill="#372958" opacity={0.3} d="M-21 0q16-2 30 1l29 3q-15 1-41-1Z" />
      <Path fill="#30274A" d="M-4-28l4 1-5 16-10 10-3-3 8-11zM0-28l7-1 2 14 9 12-4 2L3-12z" />
      <Path d="M-17-4l5 4h-8ZM14-2l7 1 .5 2h-9z" fill="#FFF1DA" />
      <Path fill="#FFBD8D" d="M-3-45L0-54l6 3-1.5 8ZM-10-33l-5 5-2-2 5-7ZM12-35l5-3 1 2-5 4z" />
      <Path fill="#FF713D" d="M-8-44q6-4 13-1l7 9 4-2 1 4-7 4-4-5 1 10q-8 2-15-1l1-10-6 7-3-3Z" />
      <Path fill="#E74938" d="M-4-42l-1 9 4 6-6 1 1-11z" />
      <Path fill="#30274A" d="M-3-47q-5-9 3-11 6-1 7 5H2l-2 6ZM-3-53q-4 0-4 4-2 5-10 1c5 1 4-10 14-5Z" />
      <Path d="M-4-54q3-7 10-2l.6 2 4 .8-14 .4Z" fill="#FDE7B0" />
    </G>
  );
}

export const Landscape = memo(function Landscape({
  width,
  height,
  evening = false,
  style,
  dayOnly = false,
}: {
  width: number;
  height: number;
  evening?: boolean;
  style?: StyleProp<ViewStyle>;
  dayOnly?: boolean;
}) {
  const id = useId().replace(/\W/g, '');
  const dark = useColorScheme() === 'dark' && !dayOnly;
  const p = dark ? moon : evening ? dusk : light;
  const sky = `sky${id}`;
  const road = `road${id}`;
  const horizon = Math.min(height, width * 0.62);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, backgroundColor: p.sky[0], overflow: 'hidden' }, style]}>
      <Svg width={width} height={horizon} style={{ position: 'absolute', bottom: 0 }} viewBox="0 0 400 248" preserveAspectRatio="xMidYMax slice">
        <Defs>
          <LinearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={p.sky[0]} />
            <Stop offset="0.46" stopColor={p.sky[1]} />
            <Stop offset="0.75" stopColor={p.sky[2]} />
          </LinearGradient>
          <LinearGradient id={road} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={p.trail} />
            <Stop offset="1" stopColor={p.near} />
          </LinearGradient>
        </Defs>
        <Rect width={400} height={248} fill={`url(#${sky})`} />
        {dark && [14, 122, 185, 222, 270, 367].map((x, i) => <Circle key={x} cx={x} cy={24 + (i * 17) % 65} r={i % 2 + 0.8} fill={p.sun} />)}
        <Circle cx={293} cy={132} r={67} fill={p.sun} opacity={0.17} />
        <Circle cx={293} cy={132} r={46} fill={p.sun} />
        <Path d="M-10 90q23-15 39-2 21-8 39 5l58 6H-10zM260 118l95-11q13-20 35-11l28-9v31zM119 131l30-3q7-9 21-5l9 5 47 3z" fill={p.mist} opacity={0.6} />
        <Path d="M160 87q5-1 8 4 2-6 8-6M184 73q4 0 6 3 2-4 6-4M141 71q3 0 5 3 1-4 5-5" stroke={p.slope} strokeWidth={1.65} strokeLinecap="round" fill="none" />
        <Path d="M0 150q74-34 156 3l45-16q9-6 20-1l34 10 26 6q78-33 119-38v141H0Z" fill={p.far} />
        <Path d="M0 124q64 4 125 36l25 12q41-18 82-15t71-8q51-21 97-16v118H0z" fill={p.ridge} />
        <Path d="M0 163q44 8 95 2t138 12q66-29 167-27v103H0z" fill={p.hill} />
        <Path d="M0 170q81-14 158 9 94 5 151-7t91 0v85H0Z" fill={p.meadow} />
        <Path d="M0 144q33-3 100 43t180 47l120 12v7H0zM400 156q-30-2-107 45-27 16-63 20l170 28z" fill={p.slope} />
        <Path d="M155 176c65 0 65 5 35 10-15 3-10 5 19 5 97 0 91 23 56 32l-72 27h-94c37-14 135-27 154-38s-11-15-48-16c-51-1-48-8-23-12 29-4 14-6-27-8Z" fill={`url(#${road})`} />
        <Cypress x={35} y={165} height={75} color={p.slope} />
        <Cypress x={54} y={178} height={48} color={p.slope} />
        <Cypress x={66} y={180} height={63} color={p.slope} />
        <Cypress x={325} y={185} height={39} color={p.slope} />
        <Cypress x={340} y={183} height={58} color={p.slope} />
        <Cypress x={354} y={173} height={29} color={p.slope} />
        <Cypress x={116} y={184} height={23} color={p.slope} />
        <Cypress x={125} y={186} height={17} color={p.slope} />
        <Walker />
        <Path d="M0 193q14-5 25 9 25-19 57 13 29-6 45 11t34 22H0zM400 188q-22 2-31 18-19-7-48 11-15-4-42 11t-53 21h174z" fill={p.shade} />
        <Path d="M16 205q-7-19 7-6t10 18q-14 0-17-12M39 224q-9-27 4-23t10 23M309 238q-4-13 7-16t-7 16M338 231q9-26 15-17t-15 17M369 222q-10-25 6-23t-6 23" fill={p.meadow} />
        {[72, 87, 92, 119, 298, 324, 330, 360, 387].map((x, i) => <Circle key={x} cx={x} cy={228 - (i * 7) % 13} r={1.6 + (i % 2)} fill={i % 3 ? p.trail : p.sun} />)}
      </Svg>
    </View>
  );
});
