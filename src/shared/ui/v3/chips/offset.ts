/**
 * Where the chosen chip's pill sits in a row of equal chips. Pure, and tested.
 * `pad` is the row's own padding round the chips.
 */
export function chipWidth(rowWidth: number, count: number, pad: number): number {
  return count > 0 ? Math.max((rowWidth - pad * 2) / count, 0) : 0;
}

export function chipOffset(index: number, rowWidth: number, count: number, pad: number): number {
  const at = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  return pad + at * chipWidth(rowWidth, count, pad);
}
