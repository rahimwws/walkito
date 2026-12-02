/**
 * What a tap on an answer does to the answers chosen, as the cards of a
 * question share it: one of several, or any number with an optional cap and
 * an optional answer that stands alone ("None of these").
 *
 * Pure, so it can be tested; `V3OptionCard` only draws.
 */
export type SelectRules = {
  /** Any number may be chosen. Otherwise a tap replaces the choice. */
  multi?: boolean;
  /** At most this many (multi only). A tap past it is refused: null. */
  max?: number;
  /** A value that excludes every other and is excluded by any other. */
  exclusive?: string;
};

/** The answers after a tap on `value`, or null when the tap is refused. */
export function toggleOption(selected: readonly string[], value: string, { multi = false, max, exclusive }: SelectRules = {}): string[] | null {
  if (!multi) return [value];
  if (selected.includes(value)) return selected.filter((item) => item !== value);
  if (value === exclusive) return [value];
  const rest = selected.filter((item) => item !== exclusive);
  if (max != null && rest.length >= max) return null;
  return [...rest, value];
}
