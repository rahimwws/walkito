import { describe, expect, test } from 'bun:test';

import { v3Motion } from '@/shared/config/v3';

import { replyHold, swapAt, swapDuration } from './beat';

const ms = v3Motion.timing;

describe('the mascot answering', () => {
  test('a pose change is the squash, or one short fade under Reduce Motion', () => {
    expect(swapDuration(ms, false)).toBe(ms.rigSquash + ms.rigRise + ms.rigLand);
    expect(swapDuration(ms, true)).toBe(ms.rigFade);
  });

  test('the new pose is drawn where the old one cannot be seen', () => {
    expect(swapAt(ms, false)).toBe(ms.rigSquash);
    expect(swapAt(ms, true)).toBe(ms.rigFade / 2);
    expect(swapAt(ms, false)).toBeLessThan(swapDuration(ms, false));
  });

  test('a reply in words holds longer than a change of pose alone', () => {
    expect(replyHold({ line: 'Got it.' }, ms, false)).toBe(ms.replyAdvance);
    expect(replyHold({}, ms, false)).toBe(ms.pickAdvance);
    expect(replyHold({ line: '' }, ms, false)).toBe(ms.pickAdvance);
    expect(replyHold({ line: null }, ms, true)).toBe(ms.pickAdvance);
  });

  test('a step may ask for its own hold, but never less than the pose change takes', () => {
    expect(replyHold({ line: 'Got it.', ms: 700 }, ms, false)).toBe(700);
    expect(replyHold({ ms: 0 }, ms, false)).toBe(swapDuration(ms, false));
    expect(replyHold({ ms: 0 }, ms, true)).toBe(ms.rigFade);
  });
});
