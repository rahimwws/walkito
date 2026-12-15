import { Image, StyleSheet, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { v3Palette } from '@/shared/config';

import { QUESTION_PHOTOS } from '../config/question-photos';

export function FootCheckImage({ source }: { source: ImageSourcePropType }) {
  const bunion = source === QUESTION_PHOTOS.bunion;
  return (
    <>
      <Image source={source} style={styles.image} resizeMode="contain" accessible={false} accessibilityIgnoresInvertColors />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 1200 800" pointerEvents="none">
        {[v3Palette.onViolet, v3Palette.violet].map((stroke, index) => bunion ? (
          <Circle key={stroke} cx={650} cy={346} r={86} stroke={stroke} strokeWidth={index === 0 ? 28 : 15} fill="none" />
        ) : (
          <Path
            key={stroke}
            d="M1090 570Q1160 507 1118 391M1084 453L1118 391L1174 433"
            stroke={stroke}
            strokeWidth={index === 0 ? 30 : 17}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
    </>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});
