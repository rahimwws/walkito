import { faces as systemFaces } from './font-faces';

/** Android keeps the system face: the classic onboarding's rounded face is
 * iOS's own, and Nunito is no longer bundled. */
export const faces = systemFaces;

export function systemTracking(_size: number): number {
  return 0;
}
