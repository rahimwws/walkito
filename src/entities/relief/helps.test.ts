import { expect, test } from 'bun:test';

import { helpsTips } from './helps';

test('only marked heels and arches get advice, with a single indoor tip for both', () => {
  expect(helpsTips([])).toEqual([]);
  expect(helpsTips(['calf', 'ankle'])).toEqual([]);
  const heel = helpsTips(['calf', 'heel']);
  const arch = helpsTips(['arch']);
  expect(heel).toContain('pages.plan.helps.shoes');
  expect(heel).not.toContain('pages.plan.helps.arch');
  expect(arch).toContain('pages.plan.helps.arch');
  expect(arch).not.toContain('pages.plan.helps.shoes');
  expect(arch).toContain('pages.plan.helps.indoors');
  expect(helpsTips(['arch', 'heel'])).toEqual([...new Set([...heel, ...arch])]);
});

test('protected feet never get the general barefoot suggestion', () => {
  for (const zone of ['heel', 'arch']) {
    for (const tips of [helpsTips([zone], ['diabetes']), helpsTips([zone], ['numb']), helpsTips([zone], undefined, true)]) {
      expect(tips).toContain('pages.plan.helps.indoorsProtected');
      expect(tips).not.toContain('pages.plan.helps.indoors');
    }
  }
});
