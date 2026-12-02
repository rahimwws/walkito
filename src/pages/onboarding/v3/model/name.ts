/**
 * What she types as her name. Pure, and tested.
 *
 * Only letters, spaces, hyphens and apostrophes are kept, as typed and with
 * no message about the rest; at most 24 characters; trimmed when it is kept.
 */
export const NAME_MAX = 24;

const NOT_NAME = /[^\p{L}\p{M} '’-]/gu;

/** The field's text after a keystroke or a paste. */
export function typedName(text: string): string {
  return Array.from(text.replace(NOT_NAME, '').replace(/^\s+/, ''))
    .slice(0, NAME_MAX)
    .join('');
}

/** The name as it is kept: no space at either end ("" is no name). */
export function keptName(text: string): string {
  return typedName(text).trim();
}
