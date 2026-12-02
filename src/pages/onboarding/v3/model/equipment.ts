/**
 * What the button of the equipment screen does with the ticks. Pure, and tested.
 *
 * There is no "none" row: with nothing ticked the button says "None of these"
 * and writes `['none']`; with something ticked it goes on with what is
 * ticked.
 */
export type EquipmentEnd = { answer: string[]; none: boolean };

export function equipmentEnd(ticked: readonly string[]): EquipmentEnd {
  const real = ticked.filter((value) => value !== 'none');
  return real.length === 0 ? { answer: ['none'], none: true } : { answer: real, none: false };
}
