import { describe, expect, test } from 'bun:test';

import { recentStart } from '../../model/journey';
import { openingCareOf, touchMorning } from './opening-care';
import { outcomeOf } from './outcome';
import { answersAfter } from './steps';

describe('where and which side', () => {
  test('missing or invalid answers are not a report of no pain', () => {
    expect(openingCareOf({}).noPain).toBe(false);
    const empty = openingCareOf({ pain: ['unknown'], side: ['left'] });
    expect(empty.noPain).toBe(false);
    expect(empty.zones).toEqual([]);
    expect(empty.side).toBeUndefined();
    expect(openingCareOf({ pain: ['heel'], side: ['unknown'] }).side).toBeUndefined();
  });

  test('adding and removing spots keeps the chosen side and the order of the other spots', () => {
    for (const side of ['left', 'right', 'both']) {
      const initial = { pain: ['heel'], side: [side] };
      const added = answersAfter(initial, 'pain', ['heel', 'arch', 'calf']);
      expect(openingCareOf(added).zones).toEqual(['heel', 'arch', 'calf']);
      const edited = openingCareOf(answersAfter(added, 'pain', ['arch', 'calf']));
      expect(edited.zones).toEqual(['arch', 'calf']);
      expect(edited.side?.value).toBe(side);
    }
  });

  test('nothing hurts clears the follow-ups and never shows a stale rating or duration', () => {
    const initial = { pain: ['heel'], side: ['both'], morningPain: '7', duration: ['weeks'] };
    const cleared = answersAfter(initial, 'pain', ['none']);
    expect(cleared).toEqual({ pain: ['none'] });
    expect(openingCareOf({ ...initial, ...cleared })).toEqual({
      noPain: true, zones: [], side: undefined, score: null, duration: undefined,
    });
    expect(outcomeOf(cleared).morning).toBeNull();
  });
});

describe('the first morning', () => {
  const sore = { pain: ['arch'], side: ['left'] };

  test('a touch at the starting position is a 5; a second touch callback keeps the edited value', () => {
    const initial = openingCareOf(sore).score;
    expect(initial).toBeNull();
    expect(touchMorning(initial)).toBe(5);
    expect(touchMorning(0)).toBe(0);
    expect(touchMorning(9)).toBe(9);
  });

  test('confirmed readings, including zero and the midpoint, are the readings shown and logged', () => {
    for (const score of [0, 5, 10]) {
      const answers = { ...sore, morningPain: String(score) };
      expect(openingCareOf(answers).score).toBe(score);
      expect(outcomeOf(answers).morning).toEqual({ score, zones: ['arch'] });
    }
  });

  test('skipping after an earlier choice removes the reading but does not bypass duration', () => {
    const skipped = answersAfter({ ...sore, morningPain: '5' }, 'morningPain', '');
    expect(openingCareOf(skipped).score).toBeNull();
    expect(openingCareOf(skipped).duration).toBeUndefined();
    expect(outcomeOf(skipped).morning).toBeNull();
    expect(outcomeOf(skipped).intake.morningPain).toBeNull();
    for (const duration of ['weeks', 'months', 'year', 'longer']) {
      const answered = answersAfter(skipped, 'duration', [duration]);
      expect(openingCareOf(answered).duration?.value).toBe(duration);
      expect(recentStart(answered)).toBe(duration === 'weeks');
      expect(outcomeOf(answered).plan.progressionOffset).toBe(duration === 'weeks' ? -1 : 0);
    }
  });
});
