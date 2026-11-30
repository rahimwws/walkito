/**
 * The classic (1.0.x) onboarding and paywall face: SF Pro Rounded, the
 * system's own rounded design on iOS ('ui-rounded'), with iOS's size tracking
 * taken back out so it sets as the bundled face did. Only the pages restored
 * to the classic look use it; the rest of the app is set in 'fonts'.
 */
import { faces as roundedFaces, systemTracking } from './classic-faces';
import type { Face, SizedFace } from './fonts';

function sized(face: Face) {
  return (fontSize: number, letterSpacing = 0): SizedFace => {
    const spacing = letterSpacing - systemTracking(fontSize);
    return spacing === 0 ? { ...face, fontSize } : { ...face, fontSize, letterSpacing: spacing };
  };
}

export const classicFonts = {
  regular: sized(roundedFaces.regular),
  medium: sized(roundedFaces.medium),
  semibold: sized(roundedFaces.semibold),
  bold: sized(roundedFaces.bold),
  heavy: sized(roundedFaces.heavy),
};

export const classicFaces: typeof roundedFaces = roundedFaces;
