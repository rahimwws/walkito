/**
 * Where a statement card goes when it is answered. Pure, and tested.
 *
 * It leaves towards its answer: Yes to the right, No to the left, a little
 * turned, so the answer is something the card did and not only a button
 * that was pressed. Under Reduce Motion it does not travel: it fades where
 * it stands.
 */
export type CardAnswer = 'yes' | 'no';

export function leaveTarget(answer: CardAnswer, width: number, reduceMotion: boolean): { x: number; rotate: number } {
  if (reduceMotion) return { x: 0, rotate: 0 };
  const sign = answer === 'yes' ? 1 : -1;
  return { x: sign * width * 0.6, rotate: sign * 8 };
}
