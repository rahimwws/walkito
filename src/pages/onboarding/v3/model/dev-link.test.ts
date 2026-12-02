import { describe, expect, test } from 'bun:test';

import { parseDevLink } from './dev-link';

describe('the v3 development link', () => {
  test('a step alone', () => {
    expect(parseDevLink('walkito.dev://?onboardingStep=morningPain')).toEqual({ step: 'morningPain', answers: null });
  });

  test('answers: a choice, several, and a bare string', () => {
    expect(parseDevLink('walkito.dev://?onboardingStep=finish&answers=pain:heel+arch,side:left,name:=Anna,morningPain:=7').answers).toEqual({
      pain: ['heel', 'arch'],
      side: ['left'],
      name: 'Anna',
      morningPain: '7',
    });
  });

  test('answers without a step, in either order with other parameters', () => {
    expect(parseDevLink('walkito.dev://?samplePrices&answers=role:walking')).toEqual({ step: null, answers: { role: ['walking'] } });
  });

  test('anything else says nothing', () => {
    expect(parseDevLink(null)).toEqual({ step: null, answers: null });
    expect(parseDevLink('walkito.dev://open/v3')).toEqual({ step: null, answers: null });
  });
});
