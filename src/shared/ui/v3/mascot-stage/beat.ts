/**
 * The ask-then-answer beat, as arithmetic. Pure, and tested.
 *
 * The mascot asks in one pose; on an answer it changes pose, its bubble says
 * a reply, and after a moment the screen moves on.
 */

/** How long a pose change takes: the squash, or the fade under Reduce Motion. */
export function swapDuration(timing: { rigSquash: number; rigRise: number; rigLand: number; rigFade: number }, reduceMotion: boolean): number {
  return reduceMotion ? timing.rigFade : timing.rigSquash + timing.rigRise + timing.rigLand;
}

/** When, inside a pose change, the new pose is drawn: at the bottom of the
 * squash, or half way through the fade, where the old one cannot be seen. */
export function swapAt(timing: { rigSquash: number; rigFade: number }, reduceMotion: boolean): number {
  return reduceMotion ? timing.rigFade / 2 : timing.rigSquash;
}

/**
 * How long the reply holds before the screen moves on. A reply in words is
 * read, so it holds longer than a change of pose alone, and never less than
 * the pose change itself takes.
 */
export function replyHold(
  reply: { line?: string | null; ms?: number },
  timing: { pickAdvance: number; replyAdvance: number; rigSquash: number; rigRise: number; rigLand: number; rigFade: number },
  reduceMotion: boolean,
): number {
  const asked = reply.ms ?? (reply.line != null && reply.line !== '' ? timing.replyAdvance : timing.pickAdvance);
  return Math.max(asked, swapDuration(timing, reduceMotion));
}
