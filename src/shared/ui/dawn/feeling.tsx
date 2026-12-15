import Svg, { Circle, Path } from 'react-native-svg';

const fills = ['#FFE29E', '#FFC9A3', '#EDC4DF', '#D2C5F8'];
const mouths = ['M14 23q6 9 12 0', 'M15 24q5 3 10 0', 'M15 26q4-4 10-1', 'M14 27q5-8 12 0'];
const eyes = ['M11 17q2-5 5 0M24 17q2-5 5 0', 'M14 15v3M26 15v3', 'M10 15l5 2M30 15l-5 2', 'M10 14l6 3-6 2M30 14l-6 3 6 2'];

export function Feeling({ index, size = 42 }: { index: number; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      <Circle cx={20} cy={20} r={19} fill={fills[index]} />
      <Path d={eyes[index]} stroke="#372B4C" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={mouths[index]} stroke="#372B4C" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
