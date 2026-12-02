/**
 * A sentence with one part marked: "That is [25 minutes] a week".
 *
 * The catalogue holds the whole sentence and marks the part to light with
 * square brackets, so each language puts them round whichever words carry the
 * sentence there. Never two keys joined: no ordering of two English pieces
 * reaches Russian or Spanish.
 *
 * No React Native import: tested under bun.
 */
export type V3Run = { text: string; lit: boolean };

export function splitMarked(text: string): V3Run[] {
  const runs: V3Run[] = [];
  const marked = /\[([^\]]+)\]/g;
  let last = 0;
  for (let match = marked.exec(text); match != null; match = marked.exec(text)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index), lit: false });
    runs.push({ text: match[1] ?? '', lit: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), lit: false });
  return runs;
}

/** The sentence as it is read out: the words, without the marks. */
export function plainOf(text: string): string {
  return splitMarked(text)
    .map((run) => run.text)
    .join('');
}

/**
 * Whether the headline is set a size down: it took more lines at the full
 * size than a display headline may have. At the smaller size it takes what
 * it takes; a headline is never cut.
 */
export function stepsDown(linesAtFullSize: number, maxLines: number): boolean {
  return linesAtFullSize > maxLines;
}
