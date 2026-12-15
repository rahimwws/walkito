import { afterEach, describe, expect, test } from 'bun:test';

import { clearV3Progress, loadV3Progress, saveV3Progress } from './progress';

afterEach(() => clearV3Progress());

describe('a return to the v3 flow with Day 1 already on file', () => {
  test('lands past the free session, on a plan already started', () => {
    saveV3Progress({ step: 'first-session', answers: { safety: ['none'] } });
    const saved = loadV3Progress(Date.now(), true);
    expect(saved?.answers['first-session']).toBe('done');
    expect(saved?.answers.programStarted).toBe('yes');
  });

  test('a session that was passed on stays passed on', () => {
    saveV3Progress({ step: 'pain', answers: { 'first-session': 'passed' } });
    expect(loadV3Progress(Date.now(), true)?.answers['first-session']).toBe('passed');
  });

  test('nothing on file: the answers are as they were kept', () => {
    saveV3Progress({ step: 'first-session', answers: { safety: ['none'] } });
    expect(loadV3Progress()?.answers).toEqual({ safety: ['none'] });
  });
});
