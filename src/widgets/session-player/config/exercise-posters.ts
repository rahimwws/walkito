import type { ImageSourcePropType } from 'react-native';

import { stepsFor } from '@/shared/config';

export function illustrationFor(exerciseId: string): ImageSourcePropType | null {
  return stepsFor(exerciseId)?.find((step) => step.image != null)?.image ?? null;
}

export const posterFor = illustrationFor;
export const thumbFor = illustrationFor;
