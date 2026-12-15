import { describe, expect, test } from 'bun:test';

import { deepLinkPath, linkTarget } from './route';

describe('first-steps links', () => {
  test('both paths open the free two-minute routine', () => {
    expect(linkTarget(['first-steps'], {})).toEqual({ to: 'routine', id: 'first_steps' });
    expect(linkTarget(['routine', 'first_steps'], {})).toEqual({ to: 'routine', id: 'first_steps' });
  });
  test('a OneLink value reaches it', () => {
    expect(linkTarget([deepLinkPath('first_steps')], {})).toEqual({ to: 'routine', id: 'first_steps' });
    expect(deepLinkPath('first-steps')).toBe('first-steps');
  });
  test('the three-minute morning and the paywall stay distinct', () => {
    expect(linkTarget(['library', 'morning'], {})).toEqual({ to: 'library', protocol: 'morning' });
    expect(linkTarget(['paywall'], {})).toEqual({ to: 'offer', offering: null });
  });
});
